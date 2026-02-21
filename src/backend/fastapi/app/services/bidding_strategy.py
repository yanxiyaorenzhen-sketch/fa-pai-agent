from typing import Dict, Any, List

class BiddingStrategyService:
    """竞拍辅助智能体 - 竞拍策略专家"""
    
    async def calculate(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """计算竞拍策略"""
        
        valuation = data.get("valuation", {})
        risk_data = data.get("riskAssessment", {})
        
        # 获取关键数据
        price_range = valuation.get("priceRange", {})
        final_price_range = valuation.get("finalPriceRange", {})
        market_price = valuation.get("marketPrice", 0)
        risk_level = risk_data.get("riskLevel", "中等")
        
        # 计算推荐出价
        recommended_min = price_range.get("min", 0)
        recommended_max = price_range.get("max", 0)
        
        if recommended_min and recommended_max:
            # 根据风险等级调整
            risk_adjustment = self._get_risk_adjustment(risk_level)
            recommended_price = (recommended_min + recommended_max) / 2 * risk_adjustment
        else:
            recommended_price = market_price * 0.8
        
        # 生成策略
        strategy = self._generate_strategy(risk_level, recommended_price, market_price)
        
        # 生成时机建议
        timing_advice = self._generate_timing_advice(data)
        
        # 生成风险提示
        risk_warnings = self._generate_risk_warnings(risk_data)
        
        # 计算竞价区间
        bidding_range = {
            "safe": round(recommended_price * 0.9, 2),
            "recommended": round(recommended_price, 2),
            "max": round(recommended_price * 1.15, 2),
        }
        
        return {
            "recommendedPrice": round(recommended_price, 2),
            "biddingRange": bidding_range,
            "strategy": strategy,
            "timingAdvice": timing_advice,
            "riskWarnings": risk_warnings,
            "advice": self._generate_advice(risk_level, recommended_price, market_price),
            "keyPoints": self._generate_key_points(risk_level)
        }
    
    def _get_risk_adjustment(self, risk_level: str) -> float:
        """根据风险等级调整系数"""
        adjustments = {
            "低": 0.95,
            "中等": 0.90,
            "中高": 0.85,
            "高": 0.80,
            "极高": 0.70,
        }
        return adjustments.get(risk_level, 0.85)
    
    def _generate_strategy(self, risk_level: str, recommended_price: float, market_price: float) -> str:
        """生成竞拍策略"""
        
        price_ratio = recommended_price / market_price if market_price else 1
        
        if risk_level in ["极高", "高"]:
            return "保守策略 - 建议低于评估价出价，控制成本为主"
        elif price_ratio > 0.95:
            return "激进策略 - 价格接近市场价，可适当追价"
        elif price_ratio < 0.7:
            return "稳健策略 - 价格优势明显，可适度竞争"
        else:
            return "平衡策略 - 价格适中，保持理性竞价"
    
    def _generate_timing_advice(self, data: Dict[str, Any]) -> str:
        """生成出价时机建议"""
        
        # 模拟分析
        advice_points = [
            "建议在拍卖结束前5-10分钟出价",
            "避免过早出价暴露心理价位",
            "最后阶段出价可有效阻挡竞争对手",
            "如遇持续竞价，考虑是否超出预算",
        ]
        
        return "；".join(advice_points)
    
    def _generate_risk_warnings(self, risk_data: Dict[str, Any]) -> List[str]:
        """生成风险提示"""
        
        warnings = []
        
        risk_level = risk_data.get("riskLevel", "中等")
        if risk_level in ["高", "极高"]:
            warnings.append("风险较高，谨慎参与竞拍")
        
        main_risks = risk_data.get("mainRisks", [])
        if main_risks:
            warnings.extend(main_risks[:2])
        
        if not warnings:
            warnings.append("请以实际看样为准")
        
        return warnings
    
    def _generate_advice(self, risk_level: str, recommended_price: float, market_price: float) -> str:
        """生成综合建议"""
        
        advice = f"根据风险评估和估值分析，建议您的心理价位控制在{recommended_price:.0f}万元以内。"
        
        if risk_level in ["高", "极高"]:
            advice += "由于风险较高，建议降低出价预期或考虑放弃。"
        elif risk_level == "低":
            advice += "风险较低，可适当提高出价。"
        
        advice += "最终出价请根据实地考察和自身预算决定。"
        
        return advice
    
    def _generate_key_points(self, risk_level: str) -> List[str]:
        """生成竞拍要点"""
        
        points = [
            "1. 实地看样了解房屋现状",
            "2. 核实产权情况和查封信息",
            "3. 了解是否可贷款及贷款条件",
            "4. 计算全部费用（税费+佣金+杂费）",
            "5. 设定最高预算线，严格执行",
        ]
        
        if risk_level in ["高", "极高"]:
            points.append("6. 建议聘请专业律师陪同")
        
        return points
