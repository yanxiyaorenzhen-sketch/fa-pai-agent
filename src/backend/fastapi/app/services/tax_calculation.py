from typing import Dict, Any

class TaxCalculationService:
    """税费测算智能体 - 税费计算"""
    
    # 契税税率（首套/二套/三套及以上）
    DEED_TAX_RATES = {
        "first": {  # 首套
            "90以下": 0.01,
            "90-144": 0.015,
            "144以上": 0.02,
        },
        "second": {  # 二套
            "90以下": 0.01,
            "90-144": 0.02,
            "144以上": 0.03,
        },
        "third": {  # 三套及以上
            "90以下": 0.03,
            "90-144": 0.03,
            "144以上": 0.03,
        },
    }
    
    # 增值税税率
    VAT_RATES = {
        "normal": 0.055,  # 普通住宅
        "non_normal": 0.055,  # 非普通住宅
        "满2年": 0,  # 满2年免征
        "满5年唯一": 0,  # 满5年且唯一免征
    }
    
    # 个人所得税税率
    PERSONAL_INCOME_TAX_RATES = {
        "normal": 0.02,  # 核定征收
        "difference": 0.2,  # 差额征收
    }
    
    # 土地增值税（别墅类）
    LAND_TAX_RATE = 0.005
    
    # 印花税率
    STAMP_TAX_RATE = 0.0005
    
    # 佣金费率
    COMMISSION_RATES = {
        "ali": 0.02,  # 阿里拍卖
        "jd": 0.018,  # 京东拍卖
        "normal": 0.015,  # 普通
    }
    
    async def calculate(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """计算税费"""
        
        # 获取关键数据
        total_price = data.get("totalPrice") or data.get("evaluationPrice", 100)  # 总价（万）
        area = data.get("area", 100)  # 面积
        house_type = data.get("houseType", "普通住宅")  # 房屋类型
        is_first_home = data.get("isFirstHome", True)  # 是否首套
        is_only_house = data.get("isOnlyHouse", True)  # 是否唯一住房
        years_owned = data.get("yearsOwned", 0)  # 持有年限
        source = data.get("source", "normal")  # 来源
        
        # 转换为元
        total_price_yuan = total_price * 10000
        
        # 判断面积区间
        if area < 90:
            area_range = "90以下"
        elif area <= 144:
            area_range = "90-144"
        else:
            area_range = "144以上"
        
        # 计算各项税费
        
        # 1. 契税
        if is_first_home:
            deed_tax_rate = self.DEED_TAX_RATES["first"][area_range]
        else:
            deed_tax_rate = self.DEED_TAX_RATES["second"][area_range]
        deed_tax = total_price_yuan * deed_tax_rate
        
        # 2. 增值税
        if house_type == "别墅":
            vat_rate = self.VAT_RATES["non_normal"]
            vat = total_price_yuan * vat_rate
        elif years_owned >= 5 and is_only_house:
            vat = 0  # 满5年唯一住房免征
        elif years_owned >= 2:
            vat = 0  # 满2年免征
        else:
            vat = total_price_yuan * self.VAT_RATES["normal"]
        
        # 3. 个人所得税
        if is_only_house and years_owned >= 5:
            personal_income_tax = 0  # 满5年唯一住房免征
        else:
            personal_income_tax = total_price_yuan * self.PERSONAL_INCOME_TAX_RATES["normal"]
        
        # 4. 印花税
        stamp_tax = total_price_yuan * self.STAMP_TAX_RATE
        
        # 5. 土地增值税（仅别墅）
        if house_type == "别墅":
            land_tax = total_price_yuan * self.LAND_TAX_RATE
        else:
            land_tax = 0
        
        # 6. 交易佣金
        commission_rate = self.COMMISSION_RATES.get(source, self.COMMISSION_RATES["normal"])
        commission = total_price_yuan * commission_rate
        
        # 7. 其他费用（评估费、登记费等）
        other_fees = 2000  # 估算
        
        # 计算总额
        total_tax = deed_tax + vat + personal_income_tax + stamp_tax + land_tax + commission + other_fees
        
        return {
            "totalTax": round(total_tax, 2),
            "taxBreakdown": {
                "契税": round(deed_tax, 2),
                "增值税": round(vat, 2),
                "个人所得税": round(personal_income_tax, 2),
                "印花税": round(stamp_tax, 2),
                "土地增值税": round(land_tax, 2),
                "交易佣金": round(commission, 2),
                "其他费用": other_fees,
            },
            "taxRates": {
                "契税": f"{deed_tax_rate*100}%",
                "增值税": f"{vat/(total_price_yuan)*100:.1f}%" if total_price_yuan > 0 else "0%",
                "个人所得税": f"{personal_income_tax/(total_price_yuan)*100:.1f}%" if total_price_yuan > 0 else "0%",
            },
            "notes": [
                "以上税费为估算值，实际以税务部门核定为准",
                "法拍房税费可能因具体情况有所不同",
                "建议竞拍前咨询当地税务机关"
            ]
        }
