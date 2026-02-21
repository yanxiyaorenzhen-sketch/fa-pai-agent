from typing import Dict, Any
import math

class ValuationService:
    """估值测算智能体 - 价格与贷款测算"""
    
    # 城市基准价格(元/平)
    CITY_BASE_PRICES = {
        "北京": 60000,
        "上海": 55000,
        "深圳": 50000,
        "广州": 35000,
        "杭州": 30000,
        "南京": 28000,
        "苏州": 22000,
        "成都": 18000,
        "武汉": 16000,
        "西安": 15000,
        "重庆": 14000,
        "天津": 22000,
    }
    
    # 城市系数
    CITY_RISK_MULTIPLIERS = {
        "北京": 1.0,
        "上海": 1.0,
        "深圳": 1.1,
        "广州": 0.95,
        "杭州": 0.9,
        "南京": 0.85,
        "苏州": 0.8,
        "成都": 0.8,
        "武汉": 0.75,
        "西安": 0.75,
        "重庆": 0.7,
        "天津": 0.8,
    }
    
    async def estimate(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """估算法拍房价格"""
        
        # 提取关键数据
        area = data.get("area", 100)  # 面积
        city = data.get("city", data.get("province", "北京"))  # 城市
        evaluation_price = data.get("evaluationPrice")  # 评估价
        total_price = data.get("totalPrice")  # 起拍价
        
        # 获取城市基准价
        base_price = self.CITY_BASE_PRICES.get(city, 20000)
        city_multiplier = self.CITY_RISK_MULTIPLIERS.get(city, 0.8)
        
        # 计算市场参考价
        market_price = area * base_price * city_multiplier / 10000  # 转换为万
        
        # 计算评估价（如果有）
        if not evaluation_price and total_price:
            # 根据起拍价估算评估价（通常起拍价是评估价的80-90%）
            evaluation_price = total_price / 0.85
        
        # 计算起拍价区间
        if total_price:
            price_min = total_price * 0.9
            price_max = total_price * 1.3
        else:
            # 估算起拍价（评估价的70-85%）
            if evaluation_price:
                price_min = evaluation_price * 0.7
                price_max = evaluation_price * 0.85
            else:
                price_min = market_price * 0.7
                price_max = market_price * 0.85
        
        # 计算成交价区间（起拍价的1.1-1.5倍）
        if total_price:
            final_price_min = total_price * 1.1
            final_price_max = total_price * 1.5
        else:
            final_price_min = price_min * 1.1
            final_price_max = price_max * 1.4
        
        # 银行评估价（取成交价区间的最大值）
        bank_price = min(final_price_max, market_price * 1.1)
        
        # 计算可贷款额度（首套70%，二套40%）
        loan_ratio_first = 0.7
        loan_ratio_second = 0.4
        loan_amount_first = bank_price * loan_ratio_first
        loan_amount_second = bank_price * loan_ratio_second
        
        # 溢价率分析
        premium_rate = 0
        if total_price and evaluation_price:
            premium_rate = ((total_price - evaluation_price) / evaluation_price) * 100
        
        return {
            "marketPrice": round(market_price, 2),
            "evaluationPrice": round(evaluation_price, 2) if evaluation_price else None,
            "startingPrice": round(total_price, 2) if total_price else None,
            "priceRange": {
                "min": round(price_min, 2),
                "max": round(price_max, 2),
            },
            "finalPriceRange": {
                "min": round(final_price_min, 2),
                "max": round(final_price_max, 2),
            },
            "bankPrice": round(bank_price, 2),
            "loanAmount": {
                "firstHome": round(loan_amount_first, 2),
                "secondHome": round(loan_amount_second, 2),
            },
            "premiumRate": round(premium_rate, 2),
            "cityMultiplier": city_multiplier,
            "notes": [
                f"基于{city}市场数据估算",
                "实际成交价可能受竞拍情况影响",
                "银行贷款额度以银行最终审批为准"
            ]
        }
