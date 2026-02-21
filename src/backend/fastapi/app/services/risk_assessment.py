from typing import Dict, Any, List

class RiskAssessmentService:
    """风险研判智能体 - 法拍风险评估"""
    
    # 风险规则
    RISK_RULES = {
        "multiple_seizure": {
            "keywords": ["轮候查封", "多次查封", "多轮查封"],
            "risk_level": "高",
            "description": "存在多次查封，过户可能受阻"
        },
        "mortgage": {
            "keywords": ["抵押", "在建工程抵押"],
            "risk_level": "中",
            "description": "存在抵押权，需要先解除抵押"
        },
        "poor_condition": {
            "keywords": ["瑕疵", "损坏", "破旧", "危房"],
            "risk_level": "中",
            "description": "房屋状况可能存在问题"
        },
        "tenant_occupied": {
            "keywords": ["租赁", "承租", "租户"],
            "risk_level": "高",
            "description": "可能存在租赁关系，需注意"
        },
        "no_land_cert": {
            "keywords": ["无土地证", "土地未分割"],
            "risk_level": "中",
            "description": "可能无法办理土地证"
        },
        "commercial_property": {
            "keywords": ["商业", "商铺", "办公"],
            "risk_level": "低",
            "description": "商业性质房产，交易税费较高"
        }
    }
    
    async def assess(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """评估法拍风险"""
        
        # 合并所有文本信息
        all_text = ""
        for key, value in data.items():
            if isinstance(value, str):
                all_text += value + " "
            elif isinstance(value, dict):
                for k, v in value.items():
                    if isinstance(v, str):
                        all_text += v + " "
        
        # 识别风险因素
        risk_factors: List[str] = []
        main_risks: List[str] = []
        
        for rule_key, rule_info in self.RISK_RULES.items():
            for keyword in rule_info["keywords"]:
                if keyword in all_text:
                    risk_factors.append(rule_info["description"])
                    if rule_info["risk_level"] == "高":
                        main_risks.append(rule_info["description"])
                    break
        
        # 计算风险等级
        high_risk_count = sum(1 for r in risk_factors if "高" in r)
        medium_risk_count = sum(1 for r in risk_factors if "中" in r)
        
        if high_risk_count >= 2:
            risk_level = "极高"
        elif high_risk_count >= 1:
            risk_level = "高"
        elif medium_risk_count >= 2:
            risk_level = "中高"
        elif medium_risk_count >= 1:
            risk_level = "中等"
        else:
            risk_level = "低"
        
        # 评估各项可行性
        transfer_feasibility = self._assess_transfer_feasibility(risk_factors, data)
        eviction_difficulty = self._assess_eviction_difficulty(data)
        loan_feasibility = self._assess_loan_feasibility(data)
        
        return {
            "riskLevel": risk_level,
            "riskFactors": risk_factors,
            "mainRisks": main_risks[:3] if main_risks else ["暂无明显风险"],
            "transferFeasibility": transfer_feasibility,
            "evictionDifficulty": eviction_difficulty,
            "loanFeasibility": loan_feasibility,
            "recommendations": self._generate_recommendations(risk_level, risk_factors)
        }
    
    def _assess_transfer_feasibility(self, risk_factors: List[str], data: Dict[str, Any]) -> str:
        """评估过户可行性"""
        if any("轮候查封" in f for f in risk_factors):
            return "困难 - 存在多次查封"
        if any("抵押" in f for f in risk_factors):
            return "一般 - 需先解除抵押"
        return "良好"
    
    def _assess_eviction_difficulty(self, data: Dict[str, Any]) -> str:
        """评估腾退难度"""
        all_text = str(data)
        if "租赁" in all_text or "承租" in all_text:
            return "困难 - 存在租赁"
        if "唯一住房" in all_text:
            return "较难 - 唯一住房"
        return "较易"
    
    def _assess_loan_feasibility(self, data: Dict[str, Any]) -> str:
        """评估贷款可行性"""
        area = data.get("area", 0)
        if area and area > 200:
            return "困难 - 面积过大"
        total_price = data.get("totalPrice") or data.get("evaluationPrice", 0)
        if total_price and total_price > 1000:
            return "一般 - 总价较高"
        return "可行"
    
    def _generate_recommendations(self, risk_level: str, risk_factors: List[str]) -> List[str]:
        """生成建议"""
        recommendations = []
        
        if risk_level in ["极高", "高"]:
            recommendations.append("建议实地考察，了解房屋实际状况")
            recommendations.append("建议咨询专业律师，评估法律风险")
        
        if any("查封" in f for f in risk_factors):
            recommendations.append("建议核实查封详情，了解债务情况")
        
        if any("租赁" in f for f in risk_factors):
            recommendations.append("建议核实租赁合同，确认租赁期限")
        
        recommendations.append("建议实地看样，了解房屋现状")
        
        return recommendations
