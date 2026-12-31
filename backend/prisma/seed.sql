-- Seed data for the clinic / hospital example schema.
-- Run against the local MySQL database: mysql -u root -p clinic_db < prisma/seed.sql

INSERT IGNORE INTO `departments` (`name`) VALUES
  ('Cardiology'),
  ('Pediatrics'),
  ('Orthopedics'),
  ('General Medicine');

INSERT IGNORE INTO `doctors` (`name`, `specialization`, `department_id`) VALUES
  ('Dr. Arjun Sharma', 'Cardiologist', 1),
  ('Dr. Meera Reddy', 'Pediatrician', 2),
  ('Dr. Suresh Kumar', 'Orthopedic Surgeon', 3),
  ('Dr. Priya Nair', 'General Physician', 4),
  ('Dr. Rohan Verma', 'Interventional Cardiologist', 1);

INSERT IGNORE INTO `patients` (`name`, `age`, `gender`, `phone`) VALUES
  ('Anita Rao', 34, 'Female', '9876543210'),
  ('Kabir Singh', 5, 'Male', '9876543211'),
  ('Sunita Devi', 67, 'Female', '9876543212'),
  ('Rahul Verma', 42, 'Male', '9876543213'),
  ('Pooja Menon', 28, 'Female', '9876543214'),
  ('Amitabh Bachchan', 78, 'Male', '9876543215'),
  ('Neha Kapoor', 12, 'Female', '9876543216'),
  ('Vikram Joshi', 33, 'Male', '9876543217'),
  ('Lakshmi Iyer', 60, 'Female', '9876543218'),
  ('Arjun Malhotra', 45, 'Male', '9876543219');

INSERT IGNORE INTO `appointments` (`patient_id`, `doctor_id`, `appointment_date`, `status`, `reason`) VALUES
  (1, 1, '2026-11-03 10:00:00', 'completed', 'Chest pain follow-up'),
  (2, 2, '2026-11-03 11:00:00', 'completed', 'Vaccination'),
  (3, 4, '2026-11-04 09:00:00', 'completed', 'General checkup'),
  (4, 3, '2026-11-04 14:00:00', 'confirmed', 'Knee pain'),
  (5, 1, '2026-11-05 10:30:00', 'confirmed', 'ECG'),
  (6, 1, '2026-11-05 11:30:00', 'completed', 'Cardiology consult'),
  (7, 2, '2026-11-06 09:30:00', 'completed', 'Fever'),
  (8, 3, '2026-11-06 15:00:00', 'pending', 'Sports injury'),
  (9, 4, '2026-11-07 10:00:00', 'completed', 'Hypertension review'),
  (10, 5, '2026-11-07 14:00:00', 'confirmed', 'Stress test'),
  (1, 1, '2026-11-08 10:00:00', 'confirmed', 'Angiogram review'),
  (2, 2, '2026-11-08 11:00:00', 'pending', 'Follow-up'),
  (4, 3, '2026-11-09 14:30:00', 'confirmed', 'Physiotherapy referral'),
  (6, 1, '2026-11-09 15:30:00', 'completed', 'Medication review'),
  (8, 3, '2026-11-10 10:00:00', 'confirmed', 'MRI follow-up');

INSERT IGNORE INTO `prescriptions` (`appointment_id`, `medicine`, `dosage`, `instructions`) VALUES
  (1, 'Atorvastatin', '20mg', 'Once daily after dinner'),
  (3, 'Paracetamol', '500mg', 'As needed for pain'),
  (5, 'Metoprolol', '50mg', 'Twice daily'),
  (6, 'Aspirin', '75mg', 'Once daily after breakfast'),
  (9, 'Amlodipine', '5mg', 'Once daily in the morning');
