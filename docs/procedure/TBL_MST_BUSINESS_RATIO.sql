-- ============================================================
-- Table: mst_business_ratio
-- Rank stored as Rank_Name (varchar), not Rank_Id
-- Matches API: GetBusinessRatio / AddBusinessRatio / UpdateBusinessRatio
-- ============================================================

CREATE TABLE IF NOT EXISTS `mst_business_ratio` (
  `Ratio_Id` INT NOT NULL AUTO_INCREMENT,
  `Rank_Name` VARCHAR(50) NOT NULL,
  `Business_From` DECIMAL(18, 2) NOT NULL,
  `Business_To` DECIMAL(18, 2) NOT NULL,
  `Achv_Business` DECIMAL(18, 2) NOT NULL,
  `Self_Business_Pct` DECIMAL(5, 2) NOT NULL,
  `Team_Business_Pct` DECIMAL(5, 2) NOT NULL,
  `Is_Active` TINYINT NOT NULL DEFAULT 1,
  `Created_By` SMALLINT NULL,
  `Created_On` DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  `Updated_By` SMALLINT NULL,
  `Updated_On` DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Ratio_Id`),
  KEY `idx_biz_ratio_rank_name` (`Rank_Name`),
  KEY `idx_biz_ratio_active` (`Is_Active`)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci
  COMMENT='HO Ratio Master — self/team business % by rank name and business range';
;
