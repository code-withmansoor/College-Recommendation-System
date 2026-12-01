/**
 * Recommendation Engine
 * College Recommendation & Admission Guidance System
 *
 * Computes an explainable 0-100 match score for a (student, college) pair
 * from 9 weighted compatibility dimensions. This is guidance, never a
 * guarantee of admission. All cutoff references are historical data only.
 */

const IMPORTANCE_WEIGHT = { 1: 1, 2: 2, 3: 3 }; // Low / Medium / High

const DISCLAIMER =
  'Recommendations are guidance based on available college data and historical information. ' +
  'Match scores do not guarantee admission. Admission depends on future cutoffs, category, ' +
  'seat availability, counselling rules, eligibility, and other official admission criteria.';

/**
 * 1. Admission Compatibility — compares student rank against historical
 *    cutoffs for the same exam/category/branch. Never predicts the future.
 */
function admissionFit(student, cutoffs) {
  const relevant = cutoffs.filter(
    (c) => c.exam === student.exam && c.category === student.category
  );

  if (relevant.length === 0) {
    return {
      score: null,
      note: 'Insufficient historical cutoff data.',
      detail: null,
    };
  }

  if (!student.rank) {
    return {
      score: null,
      note: 'Add your rank to see admission compatibility.',
      detail: null,
    };
  }

  // Use the most recent year's cutoff for the primary comparison.
  const latest = relevant.reduce((a, b) => (a.year > b.year ? a : b));
  const withinCutoff = student.rank <= latest.cutoff_rank;

  let score;
  if (withinCutoff) {
    // Closer to the cutoff (but still within it) still scores well;
    // comfortably within it scores highest.
    const ratio = student.rank / latest.cutoff_rank; // 0..1
    score = Math.round(100 - ratio * 20); // 80-100
  } else {
    // Outside cutoff: score decays as the gap grows.
    const overBy = (student.rank - latest.cutoff_rank) / latest.cutoff_rank;
    score = Math.max(0, Math.round(60 - overBy * 60));
  }

  return {
    score,
    note: withinCutoff
      ? `Your rank falls within the selected historical cutoff range for this college/branch (Exam: ${latest.exam}, Year: ${latest.year}, Category: ${latest.category}, Cutoff Rank: ${latest.cutoff_rank}).`
      : `Your rank is outside the selected historical cutoff range for this college/branch (Exam: ${latest.exam}, Year: ${latest.year}, Category: ${latest.category}, Cutoff Rank: ${latest.cutoff_rank}). Future cutoffs may differ.`,
    detail: relevant.map((c) => ({
      exam: c.exam,
      year: c.year,
      category: c.category,
      branch_id: c.branch_id,
      cutoff_rank: c.cutoff_rank,
    })),
  };
}

/**
 * 2. Branch Compatibility
 */
function branchFit(preferredBranchIds, collegeBranchIds) {
  if (!preferredBranchIds || preferredBranchIds.length === 0) {
    return { score: 50, note: 'No branch preference specified.' };
  }
  const collegeSet = new Set(collegeBranchIds);
  const matchedIndex = preferredBranchIds.findIndex((id) => collegeSet.has(id));

  if (matchedIndex === 0) {
    return { score: 100, note: 'Your preferred branch is available at this college.' };
  }
  if (matchedIndex > 0) {
    // Available as an alternative preference, not the top choice.
    const score = Math.max(60, 100 - matchedIndex * 15);
    return { score, note: 'One of your alternative preferred branches is available at this college.' };
  }
  return { score: 0, note: 'None of your preferred branches are available at this college.' };
}

/**
 * 3. Fee Compatibility
 */
function feeFit(budget, feeRecord) {
  if (!feeRecord) {
    return { score: null, note: 'Fee data unavailable for this college.', status: 'unknown' };
  }
  const annualCost = Number(feeRecord.tuition_fee || 0) + Number(feeRecord.hostel_fee || 0) + Number(feeRecord.other_fee || 0);
  if (!budget) {
    return { score: 50, note: 'Set your budget to see fee compatibility.', status: 'unspecified', annualCost };
  }

  const ratio = annualCost / budget;
  let score, status, note;
  if (ratio <= 1.0) {
    score = Math.round(100 - ratio * 20); // 80-100
    status = 'Within budget';
    note = `Estimated annual cost (₹${annualCost.toLocaleString('en-IN')}) is within your budget.`;
  } else if (ratio <= 1.2) {
    score = Math.round(70 - (ratio - 1) * 100); // ~58-70
    status = 'Near budget';
    note = `Estimated annual cost (₹${annualCost.toLocaleString('en-IN')}) is slightly above your budget.`;
  } else {
    score = Math.max(10, Math.round(50 - (ratio - 1.2) * 40));
    status = 'Above budget';
    note = `Estimated annual cost (₹${annualCost.toLocaleString('en-IN')}) is above your budget.`;
  }
  return { score, note, status, annualCost };
}

/**
 * 4. Placement Compatibility
 */
function placementFit(placementRecord) {
  if (!placementRecord) {
    return { score: null, note: 'Placement data unavailable for this year.' };
  }
  const pct = Number(placementRecord.placement_percentage || 0);
  // Normalize average salary on a rough 0-1500000 scale, capped at 100.
  const salaryScore = Math.min(100, (Number(placementRecord.average_salary || 0) / 1500000) * 100);
  const score = Math.round(pct * 0.6 + salaryScore * 0.4);
  return {
    score,
    note: `Placement performance for ${placementRecord.year}: ${pct}% placed, average salary ₹${Number(placementRecord.average_salary || 0).toLocaleString('en-IN')}.`,
  };
}

/**
 * 5. Ranking Compatibility
 */
function rankingFit(rankingRecord) {
  if (!rankingRecord) {
    return { score: null, note: 'Ranking data unavailable.' };
  }
  // Lower rank number = better. Normalize: rank 1 -> 100, rank 300+ -> ~0
  const score = Math.max(0, Math.round(100 - (rankingRecord.rank / 300) * 100));
  return {
    score,
    note: `${rankingRecord.ranking_body} ${rankingRecord.year} — Rank ${rankingRecord.rank}.`,
  };
}

/**
 * 6. Location Compatibility
 */
function locationFit(student, college) {
  if (!student.preferred_city && !student.preferred_state) {
    return { score: 50, note: 'No location preference specified.' };
  }
  if (student.preferred_city && student.preferred_city.toLowerCase() === (college.city || '').toLowerCase()) {
    return { score: 100, note: 'This college is in your preferred city.' };
  }
  if (student.preferred_state && student.preferred_state.toLowerCase() === (college.state || '').toLowerCase()) {
    return { score: 75, note: 'This college is in your preferred state.' };
  }
  return { score: 30, note: 'This college is outside your preferred state/city.' };
}

/**
 * 7. Infrastructure Compatibility
 */
function infrastructureFit(infraRecord) {
  if (!infraRecord || infraRecord.infrastructure_score == null) {
    return { score: null, note: 'Infrastructure data unavailable.' };
  }
  return { score: Math.round(infraRecord.infrastructure_score), note: 'Based on reported infrastructure score.' };
}

/**
 * 8. Hostel Compatibility
 */
function hostelFit(studentWantsHostel, collegeHasHostel) {
  if (!studentWantsHostel) {
    return { score: 100, note: 'Hostel was not required for this search.' };
  }
  if (collegeHasHostel) {
    return { score: 100, note: 'Hostel facilities are available and match your requirement.' };
  }
  return { score: 0, note: 'This college does not offer hostel facilities, but you require a hostel.' };
}

/**
 * 9. Academic / Research Compatibility — approximated from infrastructure
 *    + ranking as a proxy for research strength (no dedicated research
 *    table in this dataset).
 */
function academicFit(infraRecord, rankingRecord) {
  const infraScore = infraRecord?.infrastructure_score;
  const rankScore = rankingRecord ? Math.max(0, 100 - (rankingRecord.rank / 300) * 100) : null;
  const scores = [infraScore, rankScore].filter((s) => s != null);
  if (scores.length === 0) {
    return { score: null, note: 'Insufficient data to assess academic/research strength.' };
  }
  const score = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  return { score, note: 'Estimated from reported infrastructure and ranking data.' };
}

/**
 * Normalize a student's 1-3 importance ratings into weights summing to 1.
 */
function normalizeWeights(student) {
  const raw = {
    placement: IMPORTANCE_WEIGHT[student.placement_importance] || 2,
    fees: IMPORTANCE_WEIGHT[student.fees_importance] || 2,
    ranking: IMPORTANCE_WEIGHT[student.ranking_importance] || 2,
    infrastructure: IMPORTANCE_WEIGHT[student.infrastructure_importance] || 2,
    location: IMPORTANCE_WEIGHT[student.location_importance] || 2,
    research: IMPORTANCE_WEIGHT[student.research_importance] || 2,
  };
  // Admission, branch, and hostel are treated as baseline fit factors
  // (always weighted in), while these six are the student's stated
  // personalization sliders.
  const total = Object.values(raw).reduce((a, b) => a + b, 0);
  const normalized = {};
  Object.keys(raw).forEach((k) => {
    normalized[k] = raw[k] / total;
  });
  return normalized;
}

/**
 * Combine all dimension scores into one 0-100 match score.
 * Fixed-weight dimensions (admission, branch, hostel) always count;
 * personalized dimensions (fees, placement, ranking, infra, location,
 * research) are weighted by the student's stated importance.
 */
function computeMatchScore(dimensionScores, weights) {
  const FIXED_WEIGHT_TOTAL = 0.4; // admission + branch + hostel
  const PERSONALIZED_WEIGHT_TOTAL = 0.6;

  const fixed = {
    admission: dimensionScores.admission.score,
    branch: dimensionScores.branch.score,
    hostel: dimensionScores.hostel.score,
  };
  const fixedAvailable = Object.values(fixed).filter((s) => s != null);
  const fixedAvg = fixedAvailable.length
    ? fixedAvailable.reduce((a, b) => a + b, 0) / fixedAvailable.length
    : 50;

  const personalized = {
    fees: dimensionScores.fees.score,
    placement: dimensionScores.placement.score,
    ranking: dimensionScores.ranking.score,
    infrastructure: dimensionScores.infrastructure.score,
    location: dimensionScores.location.score,
    research: dimensionScores.academic.score,
  };

  let weightedSum = 0;
  let weightUsed = 0;
  Object.keys(personalized).forEach((key) => {
    const s = personalized[key];
    if (s != null) {
      weightedSum += s * weights[key];
      weightUsed += weights[key];
    }
  });
  const personalizedAvg = weightUsed > 0 ? weightedSum / weightUsed : 50;

  const finalScore = fixedAvg * FIXED_WEIGHT_TOTAL + personalizedAvg * PERSONALIZED_WEIGHT_TOTAL;
  return Math.round(Math.max(0, Math.min(100, finalScore)));
}

function categorize(score, admissionScore) {
  // A very poor admission fit caps the category even if other factors
  // are strong, since admission chance is central to "guidance".
  if (admissionScore != null && admissionScore < 25) {
    return score >= 70 ? 'Possible Match' : 'Explore';
  }
  if (score >= 80) return 'Strong Match';
  if (score >= 55) return 'Possible Match';
  return 'Explore';
}

/**
 * Main entry point.
 * @param {object} params
 *  student: student_profiles row + { preferredBranchIds: [] }
 *  college: colleges row
 *  collegeBranchIds: [branch_id]
 *  cutoffs: array of cutoff rows for this college
 *  latestRanking: single rankings row or null
 *  latestPlacement: single placements row or null
 *  latestFee: single fees row or null
 *  infra: single infrastructure row or null
 */
function scoreCollegeForStudent(params) {
  const {
    student,
    college,
    collegeBranchIds,
    cutoffs,
    latestRanking,
    latestPlacement,
    latestFee,
    infra,
  } = params;

  const admission = admissionFit(student, cutoffs);
  const branch = branchFit(student.preferredBranchIds, collegeBranchIds);
  const fees = feeFit(student.budget, latestFee);
  const placement = placementFit(latestPlacement);
  const ranking = rankingFit(latestRanking);
  const location = locationFit(student, college);
  const infrastructure = infrastructureFit(infra);
  const hostel = hostelFit(student.hostel_required, college.hostel_available);
  const academic = academicFit(infra, latestRanking);

  const dimensionScores = { admission, branch, fees, placement, ranking, location, infrastructure, hostel, academic };
  const weights = normalizeWeights(student);
  const matchScore = computeMatchScore(dimensionScores, weights);
  const category = categorize(matchScore, admission.score);

  const reasonsWhy = [];
  const reasonsVerify = [
    'Historical cutoff data may not represent the next admission cycle.',
    'Verify current fees on the official college website.',
    'Verify current counselling and eligibility rules.',
  ];

  if (admission.score != null && admission.score >= 60) reasonsWhy.push(admission.note);
  if (branch.score === 100) reasonsWhy.push(branch.note);
  if (fees.status === 'Within budget') reasonsWhy.push(fees.note);
  if (location.score >= 75) reasonsWhy.push(location.note);
  if (placement.score != null && placement.score >= 60) reasonsWhy.push(placement.note);
  if (hostel.score === 100 && student.hostel_required) reasonsWhy.push(hostel.note);

  if (reasonsWhy.length === 0) {
    reasonsWhy.push('This college has some data matching your profile — review the details below.');
  }

  return {
    matchScore,
    category,
    breakdown: {
      admission_fit: admission.score,
      branch_fit: branch.score,
      fee_fit: fees.score,
      placement_fit: placement.score,
      ranking_fit: ranking.score,
      location_fit: location.score,
      infrastructure_fit: infrastructure.score,
      hostel_fit: hostel.score,
      academic_fit: academic.score,
    },
    notes: {
      admission: admission.note,
      branch: branch.note,
      fees: fees.note,
      placement: placement.note,
      ranking: ranking.note,
      location: location.note,
      infrastructure: infrastructure.note,
      hostel: hostel.note,
      academic: academic.note,
    },
    reasons: {
      why_this_matches: reasonsWhy,
      things_to_verify: reasonsVerify,
    },
    disclaimer: DISCLAIMER,
  };
}

module.exports = {
  scoreCollegeForStudent,
  DISCLAIMER,
  // exported individually for unit testing
  admissionFit,
  branchFit,
  feeFit,
  placementFit,
  rankingFit,
  locationFit,
  infrastructureFit,
  hostelFit,
  academicFit,
  normalizeWeights,
};
