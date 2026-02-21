from typing import Dict, Any
import re

class PdfParserService:
    """PDF解析智能体 - 法院文件解析"""
    
    async def parse(self, pdf_content: str) -> Dict[str, Any]:
        """解析PDF内容，提取关键信息"""
        
        # 提取房产地址
        address_pattern = r'地址[：:]([^。\n]+)'
        address_match = re.search(address_pattern, pdf_content)
        address = address_match.group(1) if address_match else None
        
        # 提取权属信息
        ownership_pattern = r'权属[：:]([^。\n]+)'
        ownership_match = re.search(ownership_pattern, pdf_content)
        ownership = ownership_match.group(1) if ownership_match else None
        
        # 提取查封信息
        seizure_pattern = r'查封[：:]([^。\n]+)'
        seizure_match = re.search(seizure_pattern, pdf_content)
        seizure = seizure_match.group(1) if seizure_match else None
        
        # 提取瑕疵信息
        flaw_pattern = r'瑕疵[：:]([^。\n]+)'
        flaw_match = re.search(flaw_pattern, pdf_content)
        flaws = flaw_match.group(1) if flaw_match else None
        
        # 提取建筑面积
        area_pattern = r'面积[：:](\d+\.?\d*)\s*平'
        area_match = re.search(area_pattern, pdf_content)
        area = float(area_match.group(1)) if area_match else None
        
        # 提取评估价
        price_pattern = r'评估价[：:](\d+\.?\d*)\s*万'
        price_match = re.search(price_pattern, pdf_content)
        evaluation_price = float(price_match.group(1)) if price_match else None
        
        result = {
            "address": address,
            "ownership": ownership,
            "seizure": seizure,
            "flaws": flaws,
            "area": area,
            "evaluationPrice": evaluation_price,
            "rawContent": pdf_content[:500] if pdf_content else None,
        }
        
        return result
