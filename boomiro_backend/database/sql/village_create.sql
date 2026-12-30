SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


CREATE TABLE `village` (
  `id` int(10) UNSIGNED NOT NULL,
  `OBJECTID` varchar(100) DEFAULT NULL,
  `Abadi_Code` varchar(6) DEFAULT NULL,
  `ADRES1395` varchar(20) DEFAULT NULL,
  `title` varchar(200) DEFAULT NULL COMMENT 'عنوان',
  `province_id` tinyint(3) UNSIGNED DEFAULT 0 COMMENT 'کد استان',
  `city_id` smallint(5) UNSIGNED DEFAULT NULL COMMENT 'کد شهرستان',
  `rural_district_id` smallint(5) UNSIGNED NOT NULL COMMENT 'کد دهستان',
  `lon_old` double DEFAULT NULL COMMENT 'طول جغرافیایی',
  `lat_old` double DEFAULT NULL COMMENT 'عرض جغرافیایی',
  `lat` double DEFAULT NULL,
  `lon` double DEFAULT NULL,
  `state` tinyint(1) NOT NULL DEFAULT 1 COMMENT 'وضعیت(0:غیرفعال، 1:فعال)',
  `ostan` varchar(18) DEFAULT NULL COMMENT 'نام استان',
  `OstanCode` varchar(5) DEFAULT NULL COMMENT 'کد استان',
  `city` varchar(30) DEFAULT NULL COMMENT 'نام شهرستان',
  `ShahrestanCode` varchar(5) DEFAULT NULL COMMENT 'کد شهرستان',
  `bakhsh` varchar(17) DEFAULT NULL COMMENT 'نام بخش',
  `BakhshCode` varchar(5) DEFAULT NULL COMMENT 'کد بخش',
  `dehestan` varchar(28) DEFAULT NULL COMMENT 'نام شهر/ دهستان',
  `ShrDeh` varchar(5) DEFAULT NULL COMMENT 'کد شهر / دهستان',
  `Hozeh` smallint(3) UNSIGNED ZEROFILL DEFAULT NULL COMMENT 'کدحوزه',
  `BlkAbdName` varchar(67) DEFAULT NULL COMMENT 'نام آبادی',
  `BlkAbd` varchar(20) DEFAULT NULL COMMENT 'کد آبادی',
  `jam` varchar(5) DEFAULT NULL COMMENT 'جمعیت کل',
  `men` varchar(5) DEFAULT NULL COMMENT 'جمعیت مرد',
  `women` varchar(5) DEFAULT NULL COMMENT 'جمعیت زن',
  `khanevar` varchar(5) DEFAULT NULL COMMENT 'تعداد کل خانوار ',
  `update_ids` tinyint(4) NOT NULL DEFAULT 0,
  `va_phone` varchar(11) DEFAULT NULL,
  `va_mobile` varchar(11) DEFAULT NULL,
  `va_name` varchar(50) DEFAULT NULL,
  `council_phone1` varchar(11) NOT NULL,
  `council_phone2` varchar(11) NOT NULL,
  `council_phone3` varchar(11) NOT NULL,
  `inter_cres` varchar(15) NOT NULL,
  `txt` varchar(100) DEFAULT NULL,
  `radius` tinyint(4) DEFAULT NULL,
  `center` tinyint(4) DEFAULT NULL,
  `type` tinyint(4) DEFAULT NULL,
  `width` varchar(20) DEFAULT NULL,
  `length` varchar(20) DEFAULT NULL,
  `height` varchar(5) DEFAULT NULL,
  `village_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_general_ci COMMENT='جدول روستاها';

ALTER TABLE `village`
  ADD PRIMARY KEY (`id`);

ALTER TABLE `village`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=97539;
COMMIT;