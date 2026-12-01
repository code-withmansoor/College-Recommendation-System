-- =====================================================================
-- DEVELOPMENT / DEMO SEED DATA
-- College Recommendation & Admission Guidance System
--
-- IMPORTANT: This data is for demonstration and development purposes
-- only. Cutoffs, rankings, placements and fees are illustrative sample
-- values and do NOT represent real, current, or guaranteed figures.
-- Always verify against official sources before using in production.
-- =====================================================================

-- ---------------------------------------------------------------------
-- BRANCHES (8)
-- ---------------------------------------------------------------------
insert into branches (id, name, category) values
  ('11111111-0001-0000-0000-000000000001','Computer Science and Engineering','Engineering'),
  ('11111111-0001-0000-0000-000000000002','Artificial Intelligence','Engineering'),
  ('11111111-0001-0000-0000-000000000003','Information Science','Engineering'),
  ('11111111-0001-0000-0000-000000000004','Electronics and Communication','Engineering'),
  ('11111111-0001-0000-0000-000000000005','Electrical Engineering','Engineering'),
  ('11111111-0001-0000-0000-000000000006','Mechanical Engineering','Engineering'),
  ('11111111-0001-0000-0000-000000000007','Civil Engineering','Engineering'),
  ('11111111-0001-0000-0000-000000000008','Data Science','Engineering')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- COLLEGES (15) — demo data, mix of Karnataka + other states
-- ---------------------------------------------------------------------
insert into colleges (id, name, location, state, city, type, established_year, website, logo_url, description, hostel_available) values
  ('22222222-0002-0000-0000-000000000001','RV College of Engineering','Mysore Road','Karnataka','Bengaluru','Autonomous',1963,'https://rvce.edu.in','','A premier autonomous engineering institute known for strong industry connect and research output. (Demo data)',true),
  ('22222222-0002-0000-0000-000000000002','BMS College of Engineering','Bull Temple Road','Karnataka','Bengaluru','Autonomous',1946,'https://bmsce.ac.in','','One of the oldest private engineering colleges in India with a large alumni network. (Demo data)',true),
  ('22222222-0002-0000-0000-000000000003','PES University','Banashankari','Karnataka','Bengaluru','Deemed',1972,'https://pes.edu','','A deemed university focused on engineering, management and design. (Demo data)',true),
  ('22222222-0002-0000-0000-000000000004','M S Ramaiah Institute of Technology','MSRIT Post','Karnataka','Bengaluru','Autonomous',1962,'https://msrit.edu','','Autonomous institute with strong placement record across core and IT branches. (Demo data)',true),
  ('22222222-0002-0000-0000-000000000005','Dayananda Sagar College of Engineering','Kumaraswamy Layout','Karnataka','Bengaluru','Autonomous',1979,'https://dsce.edu.in','','Large multi-disciplinary campus with modern labs. (Demo data)',true),
  ('22222222-0002-0000-0000-000000000006','NIT Surathkal','Srinivasnagar','Karnataka','Mangaluru','Government',1960,'https://nitk.ac.in','','A National Institute of Technology with strong research and NIRF ranking. (Demo data)',true),
  ('22222222-0002-0000-0000-000000000007','SIT Tumkur','B H Road','Karnataka','Tumakuru','Private',1963,'https://sit.ac.in','','Established private engineering college in Tumakuru district. (Demo data)',true),
  ('22222222-0002-0000-0000-000000000008','JSS Science and Technology University','Mysuru','Karnataka','Mysuru','Deemed',1963,'https://sjce.ac.in','','Deemed university with a strong core engineering focus. (Demo data)',true),
  ('22222222-0002-0000-0000-000000000009','BVRIT Hyderabad','Nizampet','Telangana','Hyderabad','Private',2001,'https://bvrithyderabad.edu.in','','Private engineering college with growing placement outcomes. (Demo data)',true),
  ('22222222-0002-0000-0000-000000000010','VIT Vellore','Katpadi','Tamil Nadu','Vellore','Deemed',1984,'https://vit.ac.in','','Large deemed university popular among JEE and state-board students. (Demo data)',true),
  ('22222222-0002-0000-0000-000000000011','SRM Institute of Science and Technology','Kattankulathur','Tamil Nadu','Chennai','Deemed',1985,'https://srmist.edu.in','','Deemed university with wide branch offerings and modern campus. (Demo data)',true),
  ('22222222-0002-0000-0000-000000000012','COEP Technological University','Shivajinagar','Maharashtra','Pune','Government',1854,'https://coep.org.in','','One of the oldest engineering colleges in Asia, now a government technological university. (Demo data)',true),
  ('22222222-0002-0000-0000-000000000013','Manipal Institute of Technology','Manipal','Karnataka','Udupi','Deemed',1957,'https://manipal.edu','','Part of MAHE, known for a vibrant residential campus. (Demo data)',true),
  ('22222222-0002-0000-0000-000000000014','KLE Technological University','Vidyanagar','Karnataka','Hubballi','Deemed',1947,'https://kletech.ac.in','','Deemed technological university in North Karnataka with strong regional reputation. (Demo data)',false),
  ('22222222-0002-0000-0000-000000000015','Bangalore Institute of Technology','V V Puram','Karnataka','Bengaluru','Private',1979,'https://bit-bangalore.edu.in','','Private engineering college in central Bengaluru. (Demo data)',true)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- COLLEGE_BRANCHES (sample subset of branch availability per college)
-- ---------------------------------------------------------------------
insert into college_branches (college_id, branch_id, seats)
select c.id, b.id, 60
from colleges c cross join branches b
where (c.name, b.name) in (
  ('RV College of Engineering','Computer Science and Engineering'),
  ('RV College of Engineering','Artificial Intelligence'),
  ('RV College of Engineering','Electronics and Communication'),
  ('RV College of Engineering','Mechanical Engineering'),
  ('BMS College of Engineering','Computer Science and Engineering'),
  ('BMS College of Engineering','Information Science'),
  ('BMS College of Engineering','Civil Engineering'),
  ('PES University','Computer Science and Engineering'),
  ('PES University','Artificial Intelligence'),
  ('PES University','Data Science'),
  ('M S Ramaiah Institute of Technology','Computer Science and Engineering'),
  ('M S Ramaiah Institute of Technology','Electrical Engineering'),
  ('M S Ramaiah Institute of Technology','Mechanical Engineering'),
  ('Dayananda Sagar College of Engineering','Computer Science and Engineering'),
  ('Dayananda Sagar College of Engineering','Information Science'),
  ('NIT Surathkal','Computer Science and Engineering'),
  ('NIT Surathkal','Electronics and Communication'),
  ('NIT Surathkal','Civil Engineering'),
  ('SIT Tumkur','Computer Science and Engineering'),
  ('SIT Tumkur','Mechanical Engineering'),
  ('JSS Science and Technology University','Computer Science and Engineering'),
  ('JSS Science and Technology University','Electronics and Communication'),
  ('BVRIT Hyderabad','Computer Science and Engineering'),
  ('BVRIT Hyderabad','Data Science'),
  ('VIT Vellore','Computer Science and Engineering'),
  ('VIT Vellore','Artificial Intelligence'),
  ('VIT Vellore','Electronics and Communication'),
  ('SRM Institute of Science and Technology','Computer Science and Engineering'),
  ('SRM Institute of Science and Technology','Data Science'),
  ('COEP Technological University','Computer Science and Engineering'),
  ('COEP Technological University','Mechanical Engineering'),
  ('Manipal Institute of Technology','Computer Science and Engineering'),
  ('Manipal Institute of Technology','Information Science'),
  ('KLE Technological University','Computer Science and Engineering'),
  ('KLE Technological University','Electrical Engineering'),
  ('Bangalore Institute of Technology','Computer Science and Engineering'),
  ('Bangalore Institute of Technology','Civil Engineering')
)
on conflict (college_id, branch_id) do nothing;

-- ---------------------------------------------------------------------
-- CUTOFFS (historical, multiple years/categories — demo values)
-- ---------------------------------------------------------------------
insert into cutoffs (college_id, branch_id, exam, year, category, cutoff_rank)
select c.id, b.id, x.exam, x.year, x.category, x.cutoff_rank
from (values
  ('RV College of Engineering','Computer Science and Engineering','KCET',2024,'General',1800),
  ('RV College of Engineering','Computer Science and Engineering','KCET',2023,'General',2100),
  ('RV College of Engineering','Computer Science and Engineering','KCET',2024,'OBC',3200),
  ('RV College of Engineering','Artificial Intelligence','KCET',2024,'General',4500),
  ('BMS College of Engineering','Computer Science and Engineering','KCET',2024,'General',2600),
  ('BMS College of Engineering','Computer Science and Engineering','KCET',2023,'General',2900),
  ('BMS College of Engineering','Information Science','KCET',2024,'General',5200),
  ('PES University','Computer Science and Engineering','KCET',2024,'General',1500),
  ('PES University','Computer Science and Engineering','COMEDK',2024,'General',3400),
  ('PES University','Artificial Intelligence','KCET',2024,'General',3800),
  ('M S Ramaiah Institute of Technology','Computer Science and Engineering','KCET',2024,'General',4200),
  ('M S Ramaiah Institute of Technology','Electrical Engineering','KCET',2024,'General',12000),
  ('Dayananda Sagar College of Engineering','Computer Science and Engineering','KCET',2024,'General',8500),
  ('Dayananda Sagar College of Engineering','Information Science','KCET',2024,'General',11000),
  ('NIT Surathkal','Computer Science and Engineering','JEE Main',2024,'General',3200),
  ('NIT Surathkal','Electronics and Communication','JEE Main',2024,'General',7800),
  ('SIT Tumkur','Computer Science and Engineering','KCET',2024,'General',22000),
  ('JSS Science and Technology University','Computer Science and Engineering','KCET',2024,'General',9800),
  ('BVRIT Hyderabad','Computer Science and Engineering','JEE Main',2024,'General',45000),
  ('VIT Vellore','Computer Science and Engineering','Other',2024,'General',15000),
  ('SRM Institute of Science and Technology','Computer Science and Engineering','Other',2024,'General',18000),
  ('COEP Technological University','Computer Science and Engineering','JEE Main',2024,'General',5600),
  ('Manipal Institute of Technology','Computer Science and Engineering','Other',2024,'General',9000),
  ('KLE Technological University','Computer Science and Engineering','KCET',2024,'General',16500),
  ('Bangalore Institute of Technology','Computer Science and Engineering','KCET',2024,'General',19500)
) as x(college_name, branch_name, exam, year, category, cutoff_rank)
join colleges c on c.name = x.college_name
join branches b on b.name = x.branch_name;

-- ---------------------------------------------------------------------
-- RANKINGS (NIRF-style, demo values)
-- ---------------------------------------------------------------------
insert into rankings (college_id, ranking_body, rank, year)
select c.id, x.body, x.rank, x.year
from (values
  ('RV College of Engineering','NIRF',98,2025),
  ('BMS College of Engineering','NIRF',112,2025),
  ('PES University','NIRF',101,2025),
  ('M S Ramaiah Institute of Technology','NIRF',151,2025),
  ('Dayananda Sagar College of Engineering','NIRF',175,2025),
  ('NIT Surathkal','NIRF',14,2025),
  ('SIT Tumkur','NIRF',201,2025),
  ('JSS Science and Technology University','NIRF',89,2025),
  ('BVRIT Hyderabad','NIRF',185,2025),
  ('VIT Vellore','NIRF',11,2025),
  ('SRM Institute of Science and Technology','NIRF',26,2025),
  ('COEP Technological University','NIRF',92,2025),
  ('Manipal Institute of Technology','NIRF',59,2025),
  ('KLE Technological University','NIRF',163,2025),
) as x(college_name, body, rank, year)
join colleges c on c.name = x.college_name;
-- Note: Bangalore Institute of Technology has no NIRF ranking record in
-- this demo dataset, to illustrate handling of missing ranking data.

-- ---------------------------------------------------------------------
-- PLACEMENTS (demo values)
-- ---------------------------------------------------------------------
insert into placements (college_id, year, placement_percentage, average_salary, median_salary, highest_salary)
select c.id, x.year, x.pct, x.avg_sal, x.median_sal, x.high_sal
from (values
  ('RV College of Engineering',2024,92,850000,780000,4200000),
  ('BMS College of Engineering',2024,88,780000,700000,3600000),
  ('PES University',2024,90,900000,820000,4800000),
  ('M S Ramaiah Institute of Technology',2024,85,720000,650000,3000000),
  ('Dayananda Sagar College of Engineering',2024,78,600000,560000,2200000),
  ('NIT Surathkal',2024,94,1400000,1150000,5200000),
  ('SIT Tumkur',2024,65,480000,450000,1400000),
  ('JSS Science and Technology University',2024,82,650000,600000,2000000),
  ('BVRIT Hyderabad',2024,70,520000,480000,1600000),
  ('VIT Vellore',2024,89,950000,820000,5000000),
  ('SRM Institute of Science and Technology',2024,86,880000,780000,4400000),
  ('COEP Technological University',2024,91,1000000,900000,3800000),
  ('Manipal Institute of Technology',2024,87,920000,830000,4000000),
  ('KLE Technological University',2024,74,560000,520000,1800000)
  -- Bangalore Institute of Technology intentionally has no 2024 placement
  -- record, to demonstrate the "Placement data unavailable" empty state.
) as x(college_name, year, pct, avg_sal, median_sal, high_sal)
join colleges c on c.name = x.college_name;

-- ---------------------------------------------------------------------
-- FEES (demo values, per year)
-- ---------------------------------------------------------------------
insert into fees (college_id, tuition_fee, hostel_fee, other_fee, year)
select c.id, x.tuition, x.hostel, x.other, x.year
from (values
  ('RV College of Engineering',210000,90000,15000,2025),
  ('BMS College of Engineering',195000,85000,15000,2025),
  ('PES University',430000,110000,20000,2025),
  ('M S Ramaiah Institute of Technology',200000,90000,15000,2025),
  ('Dayananda Sagar College of Engineering',180000,80000,12000,2025),
  ('NIT Surathkal',125000,45000,10000,2025),
  ('SIT Tumkur',110000,70000,10000,2025),
  ('JSS Science and Technology University',160000,75000,12000,2025),
  ('BVRIT Hyderabad',140000,80000,12000,2025),
  ('VIT Vellore',245000,120000,18000,2025),
  ('SRM Institute of Science and Technology',285000,130000,20000,2025),
  ('COEP Technological University',95000,40000,8000,2025),
  ('Manipal Institute of Technology',450000,150000,25000,2025),
  ('KLE Technological University',155000,0,10000,2025),
  ('Bangalore Institute of Technology',175000,80000,12000,2025)
) as x(college_name, tuition, hostel, other, year)
join colleges c on c.name = x.college_name;

-- ---------------------------------------------------------------------
-- INFRASTRUCTURE (demo values)
-- ---------------------------------------------------------------------
insert into infrastructure (college_id, laboratories, library, sports, computer_facilities, campus_facilities, infrastructure_score)
select c.id, x.labs, x.library, x.sports, x.computer, x.campus, x.score
from (values
  ('RV College of Engineering','Well-equipped core & AI/ML labs','Large central library','Multiple grounds, indoor courts','High-speed campus network','Auditorium, cafeteria, Wi-Fi campus',88),
  ('BMS College of Engineering','Established core engineering labs','Central library with digital access','Football & cricket ground','Computer center with modern systems','Hostel, canteen, gym',82),
  ('PES University','Modern labs across departments','Digital library, e-resources','Indoor stadium, courts','State-of-the-art computing labs','Auditorium, food court, Wi-Fi',90),
  ('M S Ramaiah Institute of Technology','Good core & electronics labs','Well-stocked library','Sports complex','Computer labs, incubation center','Hostel, cafeteria',80),
  ('Dayananda Sagar College of Engineering','Standard labs, upgrades ongoing','Central library','Basic sports facilities','Computer labs','Large campus, canteen',72),
  ('NIT Surathkal','Research-grade labs','Excellent central library','Beachside sports complex','High-performance computing lab','Residential campus, medical center',95),
  ('SIT Tumkur','Basic core labs','Departmental libraries','Playground','Computer lab','Hostel, canteen',60),
  ('JSS Science and Technology University','Good core engineering labs','Central library','Sports ground','Computer center','Hostel, cafeteria, Wi-Fi',78),
  ('BVRIT Hyderabad','Modern labs, tie-ups with industry','Digital library','Indoor games, ground','Computer labs','Cafeteria, Wi-Fi campus',70),
  ('VIT Vellore','Extensive research labs','24x7 central library','Multiple sports complexes','Advanced computing labs, cloud lab','Large residential campus, malls nearby',93),
  ('SRM Institute of Science and Technology','Modern multi-discipline labs','Central library, e-journals','Sports complex, stadium','Computing labs, innovation center','Residential campus, food courts',89),
  ('COEP Technological University','Heritage labs, modern upgrades','Historic central library','Sports ground','Computer center','Central Pune location, hostel',85),
  ('Manipal Institute of Technology','Well-funded modern labs','Central library, MAHE network','Large sports complex','Advanced computing facilities','Vibrant residential township',91),
  ('KLE Technological University','Good core labs','Central library','Sports ground','Computer labs, innovation center','Day-scholar focused campus',68),
  ('Bangalore Institute of Technology','Standard core labs','Departmental library','Basic sports facilities','Computer lab','City campus, canteen',65)
) as x(college_name, labs, library, sports, computer, campus, score)
join colleges c on c.name = x.college_name;
