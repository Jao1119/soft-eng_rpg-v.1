-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Dec 10, 2025 at 06:13 PM
-- Server version: 8.4.7
-- PHP Version: 8.3.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `labhive`
--

-- --------------------------------------------------------

--
-- Table structure for table `approval`
--

DROP TABLE IF EXISTS `approval`;
CREATE TABLE IF NOT EXISTS `approval` (
  `approval_id` int NOT NULL AUTO_INCREMENT,
  `reservation_id` int NOT NULL,
  `approval_status` varchar(50) DEFAULT NULL,
  `approval_date` date DEFAULT NULL,
  `remarks` text,
  PRIMARY KEY (`approval_id`),
  KEY `fk_approval_reservation` (`reservation_id`)
) ENGINE=MyISAM AUTO_INCREMENT=83 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `approval`
--

INSERT INTO `approval` (`approval_id`, `reservation_id`, `approval_status`, `approval_date`, `remarks`) VALUES
(1, 1, 'Approved', '2025-11-19', 'All set'),
(2, 2, 'Approved', '2025-11-22', 'Approved'),
(3, 3, 'Denied', '2025-11-19', 'Room not available'),
(4, 4, 'Approved', '2025-11-20', 'Good to go'),
(5, 5, 'Approved', '2025-11-20', 'Approved'),
(6, 6, 'Approved', '2025-11-20', 'Approved by admin'),
(7, 7, 'Denied', '2025-12-06', 'Denied'),
(8, 8, 'Denied', '2025-11-21', 'Conflict with another reservation'),
(9, 9, 'Approved', '2025-11-22', 'Confirmed'),
(10, 10, 'Denied', '2025-11-22', 'Denied'),
(22, 34, 'Approved', '2025-11-22', 'Approved'),
(21, 33, 'Pending', NULL, ''),
(20, 32, 'Pending', NULL, ''),
(18, 30, 'Approved', '2025-12-07', 'Approved'),
(19, 31, 'Approved', '2025-12-07', 'Approved'),
(23, 35, 'Approved', '2025-12-06', 'Approved'),
(24, 36, 'Denied', '2025-11-22', 'Denied'),
(25, 37, 'Approved', '2025-11-22', 'Approved'),
(26, 38, 'Approved', '2025-11-22', 'Approved'),
(27, 39, 'Approved', '2025-11-22', 'Approved'),
(28, 40, 'Approved', '2025-11-22', 'Approved'),
(29, 41, 'Approved', NULL, ''),
(30, 42, 'Approved', NULL, ''),
(31, 43, 'Approved', '2025-11-22', 'Approved'),
(32, 44, 'Denied', '2025-11-22', 'Denied'),
(33, 45, 'Approved', '2025-11-22', 'Approved'),
(34, 46, 'Pending', NULL, ''),
(35, 47, 'Approved', '2025-12-07', 'Approved'),
(36, 48, 'Approved', '2025-12-07', 'Approved'),
(37, 49, 'Approved', '2025-12-07', 'Approved'),
(38, 50, 'Approved', '2025-12-07', 'Approved'),
(39, 51, 'Approved', '2025-12-07', 'Approved'),
(40, 52, 'Pending', NULL, ''),
(41, 53, 'Pending', NULL, ''),
(42, 54, 'Pending', NULL, ''),
(43, 55, 'Pending', NULL, ''),
(44, 56, 'Pending', NULL, ''),
(45, 57, 'Pending', NULL, ''),
(46, 46, 'Approved', '2023-03-10', 'Approved for study group'),
(47, 47, 'Approved', '2023-04-15', 'Lab equipment available'),
(48, 48, 'Approved', '2023-05-05', 'Photo lab available'),
(49, 49, 'Approved', '2023-06-01', 'Sound equipment checked'),
(50, 50, 'Approved', '2023-09-08', 'BYOD session approved'),
(51, 51, 'Approved', '2023-10-15', 'Lab work approved'),
(52, 52, 'Approved', '2023-11-20', 'Photography project approved'),
(53, 53, 'Approved', '2023-12-05', 'Recording session approved'),
(54, 54, 'Approved', '2024-01-10', 'Research work approved'),
(55, 55, 'Approved', '2024-02-15', 'IT project approved'),
(56, 56, 'Approved', '2024-03-20', 'Photography class approved'),
(57, 57, 'Approved', '2024-04-25', 'Audio production approved'),
(58, 58, 'Approved', '2024-08-10', 'Study group approved'),
(59, 59, 'Approved', '2024-09-15', 'Lab experiment approved'),
(60, 60, 'Approved', '2024-10-20', 'Photo project approved'),
(61, 61, 'Pending', NULL, 'Waiting for equipment check'),
(62, 62, 'Approved', '2025-01-05', 'Programming workshop approved'),
(63, 63, 'Approved', '2025-02-10', 'Capstone project approved'),
(64, 64, 'Approved', '2025-03-15', 'Product photography approved'),
(65, 65, 'Pending', NULL, 'Awaiting confirmation'),
(66, 66, 'Approved', '2025-10-08', 'Software testing approved'),
(67, 67, 'Denied', '2025-11-15', 'Conflict with maintenance schedule'),
(68, 68, 'Approved', '2022-02-05', 'Study group approved'),
(69, 69, 'Approved', '2022-03-10', 'Lab experiment approved'),
(70, 70, 'Approved', '2022-04-15', 'Photography session approved'),
(71, 71, 'Approved', '2022-05-20', 'Recording approved'),
(72, 72, 'Approved', '2022-09-03', 'BYOD session approved'),
(73, 73, 'Approved', '2023-01-15', 'Data science project approved'),
(74, 74, 'Approved', '2023-02-10', 'Nature photography approved'),
(75, 75, 'Approved', '2023-03-18', 'Audio book recording approved'),
(76, 76, 'Approved', '2023-08-13', 'Thesis work approved'),
(77, 77, 'Approved', '2023-11-25', 'Physics demo approved'),
(78, 78, 'Approved', '2024-01-20', 'Advanced photography approved'),
(79, 79, 'Approved', '2024-02-23', 'Sound effects approved'),
(80, 80, 'Approved', '2024-05-10', 'Study group approved'),
(81, 81, 'Approved', '2024-07-18', 'Mobile app project approved'),
(82, 82, 'Approved', '2024-10-05', 'Event coverage approved');

-- --------------------------------------------------------

--
-- Table structure for table `feedback`
--

DROP TABLE IF EXISTS `feedback`;
CREATE TABLE IF NOT EXISTS `feedback` (
  `feedback_id` int NOT NULL AUTO_INCREMENT,
  `reservation_id` int NOT NULL,
  `room_id` int NOT NULL,
  `id_number` int NOT NULL,
  `feedback_title` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `feedback_text` text,
  `rating` int DEFAULT NULL,
  `feedback_date` date DEFAULT NULL,
  PRIMARY KEY (`feedback_id`),
  KEY `fk_feedback_reservation` (`reservation_id`),
  KEY `fk_feedback_room` (`room_id`)
) ENGINE=MyISAM AUTO_INCREMENT=42 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `feedback`
--

INSERT INTO `feedback` (`feedback_id`, `reservation_id`, `room_id`, `id_number`, `feedback_title`, `feedback_text`, `rating`, `feedback_date`) VALUES
(1, 1, 1, 2230001, 'Great Study Environment', 'The Open Lab provided a perfect environment for our study group. Ample space and good internet connection.', 5, '2022-11-21'),
(2, 2, 2, 2240001, 'Well-equipped Fusion Lab', 'All equipment was functional and the lab assistant was very helpful. Made our physics project much easier.', 4, '2022-11-22'),
(3, 4, 4, 2250001, 'Excellent Sound Quality', 'The sound lab has professional-grade equipment. Recording our podcast was seamless.', 5, '2022-11-24'),
(4, 46, 1, 2230001, 'Consistently Good Service', 'Third time using the Open Lab, always reliable. Computers are well-maintained.', 4, '2023-03-16'),
(5, 47, 2, 2240001, 'Fusion Lab Needs Update', 'Some equipment is getting old, but still functional. Could use some newer software versions.', 3, '2023-04-21'),
(6, 48, 3, 2241790, 'Photography Lab Excellent', 'The lighting equipment and cameras are top-notch. Perfect for portrait work.', 5, '2023-05-11'),
(7, 49, 4, 2243774, 'Good but Could Be Better', 'Sound quality is good, but the room could use better acoustic treatment.', 4, '2023-06-06'),
(8, 50, 1, 2241234, 'BYOD Session Productive', 'Great wifi speed and power outlets everywhere. Perfect for coding marathons.', 5, '2023-09-13'),
(9, 54, 1, 2276543, 'Perfect for Thesis Work', 'Quiet environment, fast computers. Exactly what we needed for our research.', 5, '2024-01-16'),
(10, 55, 2, 2289012, 'Fusion Lab Improvements Noted', 'I can see they updated some software since my last visit. Good improvement!', 4, '2024-02-21'),
(11, 56, 3, 2298765, 'Photography Class Success', 'The lab was perfect for our class. Instructor was very knowledgeable about the equipment.', 5, '2024-03-26'),
(12, 57, 4, 2301234, 'Audio Production Made Easy', 'Recording our music was straightforward. Equipment is professional grade.', 5, '2024-05-01'),
(13, 58, 1, 2315678, 'Study Group Approved', 'Space was adequate for our group. Whiteboards and markers provided were helpful.', 4, '2024-08-15'),
(14, 5, 1, 2240001, 'Always Reliable', 'Consistently good experience with the Open Lab. Staff is friendly and helpful.', 5, '2025-11-25'),
(15, 9, 1, 2250001, 'Great for Group Projects', 'Perfect space for collaborative work. Would recommend to classmates.', 4, '2025-11-29'),
(16, 62, 1, 2352345, 'Programming Workshop Success', 'The workshop went smoothly. All participants could connect without issues.', 5, '2025-01-11'),
(17, 63, 2, 2367891, 'Capstone Project Support', 'The Fusion Lab had all the tools we needed for our project. Very satisfied.', 4, '2025-02-16'),
(18, 64, 3, 2373456, 'Product Photography Made Easy', 'The lighting setup saved us hours of work. Excellent equipment.', 5, '2025-03-21'),
(19, 66, 2, 2243774, 'Software Testing Lab', 'All required software was installed and working. Made testing efficient.', 4, '2025-10-13'),
(20, 6, 2, 2260001, 'Average Experience', 'Lab was okay but some equipment needs maintenance. Still got our work done.', 3, '2025-11-26'),
(21, 31, 3, 2241790, 'Could Be Better', 'Photo lab was crowded and some equipment was in use. Should have more cameras available.', 2, '2025-11-21'),
(22, 34, 4, 2241790, 'Sound Lab Issues', 'Had some technical difficulties with the audio interface. Technician resolved it eventually.', 3, '2025-11-21'),
(23, 37, 1, 2241790, 'Smooth Reservation Process', 'Online reservation system worked perfectly. No issues at all.', 5, '2025-11-23'),
(24, 39, 1, 2241790, 'Good Overall Experience', 'Everything worked as expected. Would use again.', 4, '2025-11-23'),
(25, 43, 2, 2241790, 'Fusion Lab Excellence', 'Best lab on campus for technical projects. All equipment modern and functional.', 5, '2025-11-23'),
(26, 45, 3, 2241790, 'Photo Lab Recommendations', 'Good but needs more natural light options. Otherwise great.', 4, '2025-11-23'),
(27, 68, 1, 2230002, 'Good for Programming Practice', 'The open lab had all the software we needed for our programming session. Internet was fast.', 4, '2022-02-11'),
(28, 69, 2, 2241790, 'Fusion Lab Well-Maintained', 'All equipment was in good working condition. Lab assistant was knowledgeable.', 5, '2022-03-16'),
(29, 70, 3, 2243774, 'Photography Lab Lighting Issues', 'The studio lights were not all working. Had to improvise with natural light.', 3, '2022-04-21'),
(30, 71, 4, 2230001, 'Sound Lab Excellent Quality', 'Professional-grade microphones and interfaces. Recording was crystal clear.', 5, '2022-05-26'),
(31, 72, 1, 2240001, 'BYOD Session Productive', 'Good workspace with ample power outlets. Perfect for coding projects.', 4, '2022-09-09'),
(32, 73, 2, 2254321, 'Data Science Project Success', 'The Fusion Lab computers had all the statistical software we needed. Processing was fast.', 5, '2023-01-21'),
(33, 74, 3, 2267890, 'Nature Photography Success', 'Great studio setup for product photography. Lighting equipment was versatile.', 4, '2023-02-16'),
(34, 75, 4, 2276543, 'Audio Book Recording', 'The sound isolation was perfect. No external noise during recording.', 5, '2023-03-23'),
(35, 76, 1, 2289012, 'Thesis Work Made Easy', 'Quiet environment for focused work. Appreciated the extended hours.', 4, '2023-08-19'),
(36, 77, 2, 2298765, 'Physics Demo Lab', 'Equipment for the demonstration was all available and functional. Good support staff.', 4, '2023-12-01'),
(37, 78, 3, 2301234, 'Advanced Lighting Class', 'The photography lab has excellent lighting equipment for advanced techniques.', 5, '2024-01-26'),
(38, 79, 4, 2315678, 'Sound Effects Creation', 'Great equipment for creating custom sound effects. Software was up to date.', 4, '2024-02-29'),
(39, 80, 1, 2329876, 'Midterm Review Session', 'Perfect space for group study. Whiteboards and markers were available.', 4, '2024-05-16'),
(40, 81, 2, 2334567, 'Mobile App Development', 'The Fusion Lab had all the development tools and emulators we needed.', 5, '2024-07-23'),
(41, 82, 3, 2348765, 'Event Photography Practice', 'Great space to practice event photography techniques. Good variety of backgrounds.', 4, '2024-10-11');

-- --------------------------------------------------------

--
-- Table structure for table `reservation`
--

DROP TABLE IF EXISTS `reservation`;
CREATE TABLE IF NOT EXISTS `reservation` (
  `reservation_id` int NOT NULL AUTO_INCREMENT,
  `room_id` int NOT NULL,
  `id_number` varchar(20) NOT NULL,
  `date_reserved` date NOT NULL,
  `purpose` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `purpose_other` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `participants` json DEFAULT NULL,
  `name_adviser` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`reservation_id`),
  KEY `fk_reservation_room` (`room_id`),
  KEY `fk_reservation_user` (`id_number`)
) ENGINE=MyISAM AUTO_INCREMENT=95 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `reservation`
--

INSERT INTO `reservation` (`reservation_id`, `room_id`, `id_number`, `date_reserved`, `purpose`, `purpose_other`, `participants`, `name_adviser`) VALUES
(1, 1, '2230001', '2025-11-20', 'Study Group', 'Math revision', '[\"2240001\", \"2241000\", \"2230001\", \"2240001\", \"2250001\"]', 'Dr. Carol'),
(2, 2, '2240001', '2025-11-21', 'Lab Experiment', 'Physics project', '[\"2240001\", \"2241000\", \"2230001\"]', 'Dr. Carol'),
(3, 3, '2230001', '2025-11-22', 'Photography', 'Portrait practice', '[\"2230001\", \"2241000\"]', 'Dr. Carol'),
(4, 4, '2250001', '2025-11-23', 'Sound Recording', 'Podcast episode', '[\"2250001\"]', 'Dr. Carol'),
(5, 1, '2240001', '2025-11-24', 'BYOD Session', 'Coding practice', '[\"2240001\", \"2241000\", \"2230001\", \"2240001\", \"2250001\", \"2260001\"]', 'Dr. Carol'),
(6, 2, '2260001', '2025-11-25', 'Lab Work', 'Chemistry experiment', '[\"2260001\", \"2241000\", \"2230001\"]', 'Dr. Carol'),
(7, 3, '2230001', '2025-11-26', 'Photography', 'Landscape photoshoot', '[\"2230001\", \"2240001\"]', 'Dr. Carol'),
(8, 4, '2240001', '2025-11-27', 'Sound Recording', 'Voice practice', '[\"2240001\"]', 'Dr. Carol'),
(9, 1, '2250001', '2025-11-28', 'Study Group', 'Science project', '[\"2250001\", \"2240001\", \"2230001\", \"2241000\", \"2260001\"]', 'Dr. Carol'),
(10, 2, '2230001', '2025-11-29', 'Lab Experiment', 'Biology experiment', '[\"2230001\", \"2241000\", \"2240001\"]', 'Dr. Carol'),
(11, 1, '2241790', '2025-11-20', 'research-related', '', '[\"asdf\", \"\"]', 'Magalong'),
(12, 1, '2241790', '2025-11-20', 'research-related', '', '[\"asdf\", \"\"]', 'Magalong'),
(13, 1, '2241790', '2025-11-20', 'research-related', '', '[\"asdf\", \"\"]', 'Magalong'),
(36, 1, '2241790', '2025-11-22', 'IT Project-related', '', '[\"2241790\"]', ''),
(35, 3, '2241790', '2025-11-20', '', '', '[\"2241790\"]', ''),
(34, 4, '2241790', '2025-11-20', 'research-related', '', '[\"2241790\"]', 'Sandra'),
(33, 3, '2241790', '2025-11-20', 'research-related', '', '[\"2241790\"]', 'Ms. Carla'),
(32, 3, '2241790', '2025-11-20', 'research-related', '', '[\"2241790\"]', 'Ms. Carla'),
(31, 3, '2241790', '2025-11-20', 'research-related', '', '[\"2241790\", \"\"]', 'Ms. Carla'),
(30, 3, '2241790', '2025-11-20', 'research-related', '', '[\"2241790\", \"\"]', 'Ms. Carla'),
(37, 1, '2241790', '2025-11-22', 'IT Project-related', '', '[\"2241790\"]', ''),
(38, 1, '2241790', '2025-11-22', 'others', 'Thesis', '[\"2241790\"]', ''),
(39, 1, '2241790', '2025-11-22', 'research-related', '', '[\"2241790\"]', ''),
(40, 4, '2241790', '2025-11-22', 'others', 'Thesis', '[\"2241790\"]', ''),
(41, 4, '2241790', '2025-11-22', 'others', 'Thesis', '[\"2241790\"]', ''),
(42, 4, '2241790', '2025-11-22', 'others', 'Thesis', '[\"2241790\"]', ''),
(43, 2, '2241790', '2025-11-22', 'IT Project-related', '', '[\"2241790\"]', ''),
(44, 4, '2241790', '2025-11-22', 'research-related', '', '[\"2241790\"]', ''),
(45, 3, '2241790', '2025-11-22', 'IT Project-related', '', '[\"2241790\"]', ''),
(46, 2, '2241790', '2025-12-07', 'IT Project-related', '', '[\"2241790\", \"chester caliva\"]', ''),
(47, 4, '2241790', '2025-12-07', 'IT Project-related', '', '[\"2241790\", \"ian\", \"2243743\", \"2192145\"]', 'francisco cortez'),
(48, 4, '2241790', '2025-12-07', 'IT Project-related', '', '[\"2241790\", \"ian\", \"2243743\", \"2192145\"]', 'francisco cortez'),
(49, 3, '2241790', '2025-12-07', 'IT Project-related', '', '[\"2241790\", \"ian\"]', 'francisco cortez'),
(50, 2, '2241790', '2025-12-07', 'IT Project-related', '', '[\"2241790\", \"anna\"]', 'francisco cortez'),
(51, 2, '2241790', '2025-12-07', 'research-related', '', '[\"2241790\", \"ian\"]', 'francisco cortez'),
(52, 2, '2241790', '2025-12-07', 'research-related', '', '[\"2241790\", \"chester caliva\"]', 'francisco cortez'),
(53, 4, '2241790', '2025-12-07', 'IT Project-related', '', '[\"2241790\", \"ian\"]', ''),
(54, 3, '2241790', '2025-12-07', 'IT Project-related', '', '[\"2241790\"]', ''),
(55, 2, '2241790', '2025-12-07', 'IT Project-related', '', '[\"2241790\", \"john\"]', ''),
(56, 4, '2241790', '2025-12-07', 'research-related', '', '[\"2241790\", \"2243743\", \"2192257\"]', 'francisco cortez'),
(57, 4, '2241790', '2025-12-07', 'research-related', '', '[\"2241790\", \"2243743\", \"2192257\"]', 'francisco cortez'),
(58, 1, '2230001', '2023-03-15', 'Study Group', 'Math revision', '[\"2240001\", \"2241000\"]', 'Dr. Carol'),
(59, 2, '2240001', '2023-04-20', 'Lab Experiment', 'Physics project', '[\"2241790\", \"2243774\"]', 'Dr. Smith'),
(60, 3, '2241790', '2023-05-10', 'Photography Project', 'Portrait practice', '[\"2241234\", \"2245678\"]', 'Ms. Carla'),
(61, 4, '2243774', '2023-06-05', 'Sound Recording', 'Podcast episode', '[\"2254321\"]', 'Mr. Johnson'),
(62, 1, '2241234', '2023-09-12', 'BYOD Session', 'Coding practice', '[\"2267890\", \"2276543\"]', 'Prof. Davis'),
(63, 2, '2245678', '2023-10-18', 'Lab Work', 'Chemistry experiment', '[\"2289012\"]', 'Dr. Wilson'),
(64, 3, '2254321', '2023-11-22', 'Photography', 'Landscape photoshoot', '[\"2298765\", \"2301234\"]', 'Ms. Thompson'),
(65, 4, '2267890', '2023-12-08', 'Sound Recording', 'Voice practice', '[\"2315678\"]', 'Mr. Anderson'),
(66, 1, '2276543', '2024-01-15', 'Research-related', 'Thesis work', '[\"2329876\", \"2334567\"]', 'Dr. Miller'),
(67, 2, '2289012', '2024-02-20', 'IT Project-related', 'Web development', '[\"2348765\"]', 'Prof. Brown'),
(68, 3, '2298765', '2024-03-25', 'Photography Class', 'Studio practice', '[\"2352345\", \"2367891\"]', 'Ms. Garcia'),
(69, 4, '2301234', '2024-04-30', 'Audio Production', 'Music recording', '[\"2373456\"]', 'Mr. Davis'),
(70, 1, '2315678', '2024-08-14', 'Study Group', 'Final exam prep', '[\"2230001\", \"2240001\"]', 'Dr. Taylor'),
(71, 2, '2329876', '2024-09-19', 'Lab Experiment', 'Data analysis', '[\"2241790\"]', 'Dr. White'),
(72, 3, '2334567', '2024-10-24', 'Photo Project', 'Documentary', '[\"2243774\", \"2241234\"]', 'Ms. Lee'),
(73, 4, '2348765', '2024-11-28', 'Sound Design', 'Film audio', '[\"2245678\"]', 'Mr. Harris'),
(74, 1, '2352345', '2025-01-10', 'BYOD Session', 'Programming workshop', '[\"2254321\", \"2267890\"]', 'Dr. Clark'),
(75, 2, '2367891', '2025-02-15', 'Research-related', 'Capstone project', '[\"2276543\"]', 'Prof. Walker'),
(76, 3, '2373456', '2025-03-20', 'Photography', 'Product photos', '[\"2289012\", \"2298765\"]', 'Ms. Allen'),
(77, 1, '2241790', '2025-09-05', 'Study Group', 'Group project', '[\"2301234\", \"2315678\"]', 'Dr. Carol'),
(78, 2, '2243774', '2025-10-12', 'Lab Experiment', 'Software testing', '[\"2329876\", \"2334567\"]', 'Dr. Smith'),
(79, 3, '2241234', '2025-11-18', 'Photography', 'Portfolio work', '[\"2348765\"]', 'Ms. Garcia'),
(80, 1, '2230002', '2022-02-10', 'Study Group', 'Programming practice', '[\"2230001\", \"2240001\"]', 'Dr. Moore'),
(81, 2, '2241790', '2022-03-15', 'Lab Experiment', 'Chemistry analysis', '[\"2243774\"]', 'Dr. Smith'),
(82, 3, '2243774', '2022-04-20', 'Photography', 'Architecture photos', '[\"2230001\"]', 'Ms. Thompson'),
(83, 4, '2230001', '2022-05-25', 'Sound Recording', 'Voice over work', '[\"2240001\"]', 'Mr. Johnson'),
(84, 1, '2240001', '2022-09-08', 'BYOD Session', 'Web development', '[\"2250001\", \"2260001\"]', 'Prof. Davis'),
(85, 2, '2254321', '2023-01-20', 'Lab Work', 'Data science project', '[\"2267890\"]', 'Dr. Wilson'),
(86, 3, '2267890', '2023-02-15', 'Photography', 'Nature photography', '[\"2276543\"]', 'Ms. Garcia'),
(87, 4, '2276543', '2023-03-22', 'Sound Recording', 'Audio book recording', '[\"2289012\"]', 'Mr. Anderson'),
(88, 1, '2289012', '2023-08-18', 'Research-related', 'Thesis data collection', '[\"2298765\", \"2301234\"]', 'Dr. Taylor'),
(89, 2, '2298765', '2023-11-30', 'Lab Experiment', 'Physics demonstration', '[\"2315678\"]', 'Prof. Brown'),
(90, 3, '2301234', '2024-01-25', 'Photography Class', 'Advanced lighting', '[\"2329876\"]', 'Ms. Lee'),
(91, 4, '2315678', '2024-02-28', 'Audio Production', 'Sound effects', '[\"2334567\"]', 'Mr. Harris'),
(92, 1, '2329876', '2024-05-15', 'Study Group', 'Midterm review', '[\"2348765\", \"2352345\"]', 'Dr. Miller'),
(93, 2, '2334567', '2024-07-22', 'IT Project-related', 'Mobile app development', '[\"2367891\"]', 'Prof. Walker'),
(94, 3, '2348765', '2024-10-10', 'Photography', 'Event coverage', '[\"2373456\"]', 'Ms. Allen');

-- --------------------------------------------------------

--
-- Table structure for table `reservation_slot`
--

DROP TABLE IF EXISTS `reservation_slot`;
CREATE TABLE IF NOT EXISTS `reservation_slot` (
  `reservation_id` int NOT NULL,
  `date` date NOT NULL,
  `time_slot_start` time NOT NULL,
  `time_slot_end` time NOT NULL
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `reservation_slot`
--

INSERT INTO `reservation_slot` (`reservation_id`, `date`, `time_slot_start`, `time_slot_end`) VALUES
(1, '2025-11-20', '08:30:00', '09:30:00'),
(2, '2025-11-21', '13:30:00', '14:30:00'),
(2, '2025-11-21', '14:30:00', '15:30:00'),
(3, '2025-11-22', '10:30:00', '11:30:00'),
(3, '2025-11-22', '11:30:00', '12:30:00'),
(4, '2025-11-24', '14:30:00', '15:30:00'),
(5, '2025-11-24', '08:30:00', '09:30:00'),
(5, '2025-11-24', '09:30:00', '10:30:00'),
(6, '2025-11-25', '13:30:00', '14:30:00'),
(6, '2025-11-25', '14:30:00', '15:30:00'),
(7, '2025-11-26', '10:30:00', '11:30:00'),
(7, '2025-11-26', '11:30:00', '12:30:00'),
(8, '2025-11-27', '14:30:00', '15:30:00'),
(9, '2025-11-28', '09:30:00', '10:30:00'),
(9, '2025-11-28', '10:30:00', '11:30:00'),
(10, '2025-11-29', '13:30:00', '14:30:00'),
(10, '2025-11-29', '14:30:00', '15:30:00'),
(12, '2025-11-23', '08:30:00', '09:30:00'),
(12, '2025-11-23', '10:30:00', '11:30:00'),
(12, '2025-11-24', '09:30:00', '10:30:00'),
(12, '2025-11-24', '10:30:00', '11:30:00'),
(13, '2025-11-23', '08:30:00', '09:30:00'),
(13, '2025-11-23', '10:30:00', '11:30:00'),
(13, '2025-11-24', '09:30:00', '10:30:00'),
(13, '2025-11-24', '10:30:00', '11:30:00'),
(30, '2025-11-21', '14:30:00', '15:30:00'),
(31, '2025-11-21', '14:30:00', '15:30:00'),
(32, '2025-11-21', '14:30:00', '15:30:00'),
(33, '2025-11-21', '14:30:00', '15:30:00'),
(34, '2025-11-24', '16:30:00', '17:30:00'),
(35, '2025-11-29', '14:30:00', '15:30:00'),
(36, '2025-11-29', '08:30:00', '09:30:00'),
(36, '2025-11-29', '09:30:00', '10:30:00'),
(37, '2025-11-29', '08:30:00', '09:30:00'),
(37, '2025-11-29', '09:30:00', '10:30:00'),
(38, '2025-11-29', '09:30:00', '10:30:00'),
(38, '2025-11-27', '08:30:00', '09:30:00'),
(39, '2025-11-29', '09:30:00', '10:30:00'),
(39, '2025-11-27', '08:30:00', '09:30:00'),
(40, '2025-11-29', '14:30:00', '15:30:00'),
(41, '2025-11-29', '14:30:00', '15:30:00'),
(42, '2025-11-29', '14:30:00', '15:30:00'),
(43, '2025-11-29', '14:30:00', '15:30:00'),
(44, '2025-11-28', '15:30:00', '16:30:00'),
(45, '2025-11-22', '08:30:00', '09:30:00'),
(45, '2025-11-22', '09:30:00', '10:30:00'),
(46, '2025-12-06', '11:30:00', '12:30:00'),
(47, '2025-12-08', '08:30:00', '09:30:00'),
(47, '2025-12-08', '09:30:00', '10:30:00'),
(47, '2025-12-08', '12:30:00', '13:30:00'),
(47, '2025-12-24', '14:30:00', '15:30:00'),
(47, '2025-12-24', '12:30:00', '13:30:00'),
(47, '2025-12-24', '15:30:00', '16:30:00'),
(48, '2025-12-08', '08:30:00', '09:30:00'),
(48, '2025-12-08', '09:30:00', '10:30:00'),
(48, '2025-12-08', '12:30:00', '13:30:00'),
(48, '2025-12-24', '14:30:00', '15:30:00'),
(48, '2025-12-24', '12:30:00', '13:30:00'),
(48, '2025-12-24', '15:30:00', '16:30:00'),
(49, '2025-12-12', '14:30:00', '15:30:00'),
(50, '2025-12-16', '11:30:00', '12:30:00'),
(50, '2025-12-16', '12:30:00', '13:30:00'),
(50, '2025-12-24', '11:30:00', '12:30:00'),
(50, '2025-12-24', '14:30:00', '15:30:00'),
(51, '2025-12-04', '08:30:00', '09:30:00'),
(51, '2025-12-04', '11:30:00', '12:30:00'),
(51, '2025-12-05', '09:30:00', '10:30:00'),
(51, '2025-12-05', '12:30:00', '13:30:00'),
(52, '2025-12-17', '08:30:00', '09:30:00'),
(52, '2025-12-17', '11:30:00', '12:30:00'),
(52, '2025-12-17', '09:30:00', '10:30:00'),
(53, '2025-12-17', '08:30:00', '09:30:00'),
(53, '2025-12-17', '11:30:00', '12:30:00'),
(54, '2025-12-12', '11:30:00', '12:30:00'),
(54, '2025-12-12', '12:30:00', '13:30:00'),
(55, '2025-12-10', '08:30:00', '09:30:00'),
(55, '2025-12-10', '11:30:00', '12:30:00'),
(55, '2025-12-10', '14:30:00', '15:30:00'),
(55, '2025-12-10', '15:30:00', '16:30:00'),
(55, '2025-12-25', '15:30:00', '16:30:00'),
(55, '2025-12-25', '16:30:00', '17:30:00'),
(56, '2025-12-18', '14:30:00', '15:30:00'),
(56, '2025-12-18', '15:30:00', '16:30:00'),
(56, '2025-12-26', '15:30:00', '16:30:00'),
(56, '2025-12-26', '16:30:00', '17:30:00'),
(57, '2025-12-18', '14:30:00', '15:30:00'),
(57, '2025-12-18', '15:30:00', '16:30:00'),
(57, '2025-12-26', '15:30:00', '16:30:00'),
(57, '2025-12-26', '16:30:00', '17:30:00'),
(46, '2023-03-15', '09:00:00', '11:00:00'),
(47, '2023-04-20', '13:00:00', '15:00:00'),
(48, '2023-05-10', '10:00:00', '12:00:00'),
(49, '2023-06-05', '14:00:00', '16:00:00'),
(50, '2023-09-12', '08:00:00', '10:00:00'),
(51, '2023-10-18', '13:00:00', '15:00:00'),
(52, '2023-11-22', '10:00:00', '12:00:00'),
(53, '2023-12-08', '15:00:00', '17:00:00'),
(54, '2024-01-15', '09:00:00', '11:00:00'),
(55, '2024-02-20', '13:00:00', '15:00:00'),
(56, '2024-03-25', '10:00:00', '12:00:00'),
(57, '2024-04-30', '14:00:00', '16:00:00'),
(58, '2024-08-14', '08:00:00', '10:00:00'),
(59, '2024-09-19', '13:00:00', '15:00:00'),
(60, '2024-10-24', '10:00:00', '12:00:00'),
(61, '2024-11-28', '15:00:00', '17:00:00'),
(62, '2025-01-10', '09:00:00', '11:00:00'),
(63, '2025-02-15', '13:00:00', '15:00:00'),
(64, '2025-03-20', '10:00:00', '12:00:00'),
(65, '2025-09-05', '08:00:00', '10:00:00'),
(66, '2025-10-12', '13:00:00', '15:00:00'),
(67, '2025-11-18', '10:00:00', '12:00:00'),
(68, '2022-02-10', '10:00:00', '12:00:00'),
(69, '2022-03-15', '14:00:00', '16:00:00'),
(70, '2022-04-20', '09:00:00', '11:00:00'),
(71, '2022-05-25', '13:00:00', '15:00:00'),
(72, '2022-09-08', '08:00:00', '10:00:00'),
(73, '2023-01-20', '13:00:00', '15:00:00'),
(74, '2023-02-15', '10:00:00', '12:00:00'),
(75, '2023-03-22', '14:00:00', '16:00:00'),
(76, '2023-08-18', '09:00:00', '11:00:00'),
(77, '2023-11-30', '13:00:00', '15:00:00'),
(78, '2024-01-25', '10:00:00', '12:00:00'),
(79, '2024-02-28', '14:00:00', '16:00:00'),
(80, '2024-05-15', '08:00:00', '10:00:00'),
(81, '2024-07-22', '13:00:00', '15:00:00'),
(82, '2024-10-10', '10:00:00', '12:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `rooms`
--

DROP TABLE IF EXISTS `rooms`;
CREATE TABLE IF NOT EXISTS `rooms` (
  `room_id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `room_num` varchar(5) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `description` text,
  `max_capacity` varchar(3) NOT NULL,
  `images` longblob,
  PRIMARY KEY (`room_id`)
) ENGINE=MyISAM AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `rooms`
--

INSERT INTO `rooms` (`room_id`, `name`, `room_num`, `description`, `max_capacity`, `images`) VALUES
(1, 'Open/BYOD', NULL, NULL, '35', NULL),
(2, 'Fusion Lab', '', NULL, '4', NULL),
(3, 'Photo Lab', '', NULL, '4', NULL),
(4, 'Sound Lab', '', NULL, '1', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id_number` varchar(20) NOT NULL,
  `fname` text NOT NULL,
  `lname` text NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(20) NOT NULL,
  `program` varchar(100) DEFAULT NULL,
  `year_level` int DEFAULT NULL,
  `birthdate` date DEFAULT NULL,
  PRIMARY KEY (`id_number`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id_number`, `fname`, `lname`, `email`, `password`, `role`, `program`, `year_level`, `birthdate`) VALUES
('2241790', 'STEVE', 'RETUYA', '2241790@slu.edu.ph', 'testing', 'student', 'Computer Science', 3, '2004-08-12'),
('2243774', 'MARK CHESTER', 'CALIVA', '2243774@slu.edu.ph', 'testing', 'student', 'Computer Science', 3, '2025-11-16'),
('2230001', 'ALICE', 'GUO', 'alice@example.com', 'password123', 'student', 'Computer Science', 3, '2002-05-10'),
('2240001', 'BOB', 'SEI', 'bob@example.com', 'password123', 'student', 'Information Technology', 2, '2003-03-22'),
('2250001', 'CAROL', 'LING', 'carol@example.com', 'password123', 'supervisor', 'Engineering', NULL, '1985-11-15'),
('2260001', 'DAVE', 'MOAR', 'dave@example.com', 'password123', 'admin', NULL, NULL, '1990-07-30'),
('2230002', 'GREY', 'GORY', '2230002@example.com', 'password123', 'student', 'Select your Program', 3, '2025-11-11'),
('2243743', 'GIZELLE', 'LIMANGAN', '2243743@slu.edu.ph', 'pass123', 'student', 'Bachelor of Science in Computer Science', 3, '2004-06-21'),
('2255070', 'TESTING', 'ONE', '22455070mslp@slu.edu.ph', 'password', 'student', 'Bachelor of Multimedia Arts', 2, '2005-11-24'),
('2241234', 'Maria', 'Garcia', '2241234@slu.edu.ph', 'testing', 'student', 'Information Technology', 2, '2003-06-15'),
('2245678', 'James', 'Wilson', '2245678@slu.edu.ph', 'testing', 'student', 'Computer Science', 3, '2002-11-30'),
('2254321', 'Sarah', 'Johnson', '2254321@slu.edu.ph', 'testing', 'student', 'Information Technology', 1, '2004-02-25'),
('2267890', 'Michael', 'Brown', '2267890@slu.edu.ph', 'testing', 'student', 'Computer Engineering', 2, '2003-08-18'),
('2276543', 'Emily', 'Davis', '2276543@slu.edu.ph', 'testing', 'student', 'Computer Science', 4, '2001-12-05'),
('2289012', 'David', 'Martinez', '2289012@slu.edu.ph', 'testing', 'student', 'Information Technology', 3, '2002-09-22'),
('2298765', 'Jennifer', 'Taylor', '2298765@slu.edu.ph', 'testing', 'student', 'Computer Engineering', 2, '2003-04-14'),
('2301234', 'Robert', 'Anderson', '2301234@slu.edu.ph', 'testing', 'student', 'Computer Science', 1, '2004-07-08'),
('2315678', 'Lisa', 'Thomas', '2315678@slu.edu.ph', 'testing', 'student', 'Information Technology', 4, '2001-10-31'),
('2329876', 'William', 'White', '2329876@slu.edu.ph', 'testing', 'student', 'Computer Science', 3, '2002-03-19'),
('2334567', 'Amanda', 'Harris', '2334567@slu.edu.ph', 'testing', 'student', 'Information Technology', 2, '2003-05-27'),
('2348765', 'Christopher', 'Lee', '2348765@slu.edu.ph', 'testing', 'student', 'Computer Engineering', 4, '2001-01-12'),
('2352345', 'Jessica', 'Clark', '2352345@slu.edu.ph', 'testing', 'student', 'Computer Science', 1, '2004-09-03'),
('2367891', 'Daniel', 'Walker', '2367891@slu.edu.ph', 'testing', 'student', 'Information Technology', 3, '2002-07-25'),
('2373456', 'Ashley', 'Allen', '2373456@slu.edu.ph', 'testing', 'student', 'Computer Science', 2, '2003-11-09');
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
