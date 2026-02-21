from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, Dict, Any
import os
import uuid
from dotenv import load_dotenv
from app.services.pdf_parser import PdfParserService
from app.services.link_parser import LinkParserService
from app.services.risk_assessment import RiskAssessmentService
from app.services.valuation import ValuationService
from app.services.bidding_strategy import BiddingStrategyService
from app.services.tax_calculation import TaxCalculationService
from app.services.mcp_orchestrator import mcp_orchestrator

load_dotenv()

app = FastAPI(
    title="法拍房AI智能分析服务",
    description="提供法拍房AI分析、MCP调度、6大子智能体服务",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Services
pdf_parser = PdfParserService()
link_parser = LinkParserService()
risk_assessment = RiskAssessmentService()
valuation = ValuationService()
bidding_strategy = BiddingStrategyService()
tax_calculation = TaxCalculationService()

# ========== Request Models ==========

class AnalysisRequest(BaseModel):
    analysisId: Optional[str] = None
    sourceUrl: Optional[str] = None
    sourceType: Optional[str] = None
    pdfContent: Optional[str] = None

class TaskStatusRequest(BaseModel):
    taskId: str

# ========== Root & Health ==========

@app.get("/")
async def root():
    return {"message": "法拍房AI智能分析服务已启动", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# ========== MCP - 6大子智能体接口 ==========

@app.post("/ai/pdf-parse")
async def pdf_parse(request: AnalysisRequest):
    """PDF解析智能体 - 解析法院文件"""
    try:
        if not request.pdfContent:
            raise HTTPException(status_code=400, detail="请提供PDF内容")
        
        result = await pdf_parser.parse(request.pdfContent)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF解析失败: {str(e)}")

@app.post("/ai/link-parse")
async def link_parse(request: AnalysisRequest):
    """链接解析智能体 - 抓取法拍链接"""
    try:
        if not request.sourceUrl:
            raise HTTPException(status_code=400, detail="请提供法拍链接")
        
        result = await link_parser.parse(request.sourceUrl, request.sourceType or "ali")
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"链接解析失败: {str(e)}")

@app.post("/ai/risk-assessment")
async def risk_assess(data: Dict[str, Any]):
    """风险研判智能体 - 评估法拍风险"""
    try:
        result = await risk_assessment.assess(data)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"风险评估失败: {str(e)}")

@app.post("/ai/valuation")
async def valuation_estimate(data: Dict[str, Any]):
    """估值测算智能体 - 预估成交价"""
    try:
        result = await valuation.estimate(data)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"估值测算失败: {str(e)}")

@app.post("/ai/bidding-strategy")
async def bidding_strategy_calculate(data: Dict[str, Any]):
    """竞拍辅助智能体 - 计算策略"""
    try:
        result = await bidding_strategy.calculate(data)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"竞拍策略计算失败: {str(e)}")

@app.post("/ai/tax-calculation")
async def tax_calculate(data: Dict[str, Any]):
    """税费测算智能体 - 计算税费"""
    try:
        result = await tax_calculation.calculate(data)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"税费计算失败: {str(e)}")

# ========== MCP - 综合分析 ==========

@app.post("/ai/comprehensive-analysis")
async def comprehensive_analysis(request: AnalysisRequest):
    """MCP调度引擎 - 综合分析（同步返回）"""
    try:
        task_id = request.analysisId or str(uuid.uuid4())
        
        result = await mcp_orchestrator.execute_comprehensive_analysis(
            task_id=task_id,
            input_data={
                "sourceUrl": request.sourceUrl,
                "sourceType": request.sourceType,
                "pdfContent": request.pdfContent,
            }
        )
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"综合分析失败: {str(e)}")

@app.post("/ai/comprehensive-analysis/stream")
async def comprehensive_analysis_stream(request: AnalysisRequest):
    """MCP调度引擎 - 综合分析（流式输出）"""
    try:
        task_id = request.analysisId or str(uuid.uuid4())
        
        async def event_generator():
            async for chunk in mcp_orchestrator.execute_comprehensive_analysis_stream(
                task_id=task_id,
                input_data={
                    "sourceUrl": request.sourceUrl,
                    "sourceType": request.sourceType,
                    "pdfContent": request.pdfContent,
                }
            ):
                yield chunk
        
        return StreamingResponse(
            event_generator(),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Accel-Buffering": "no",
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"流式分析失败: {str(e)}")

# ========== MCP - 任务管理 ==========

@app.get("/ai/task/{task_id}")
async def get_task_status(task_id: str):
    """获取任务状态"""
    status = mcp_orchestrator.get_task_status(task_id)
    if not status:
        raise HTTPException(status_code=404, detail="任务不存在")
    return status

# ========== MCP - 任务拆解测试 ==========

@app.get("/ai/agents")
async def list_agents():
    """列出所有AI智能体"""
    return {
        "agents": [
            {"type": "pdf_parser", "name": "PDF解析智能体", "description": "解析法院PDF文件"},
            {"type": "link_parser", "name": "链接解析智能体", "description": "抓取阿里/淘宝法拍链接"},
            {"type": "risk_assessment", "name": "风险研判智能体", "description": "评估法拍风险"},
            {"type": "valuation", "name": "估值测算智能体", "description": "预估成交价和贷款额度"},
            {"type": "bidding_strategy", "name": "竞拍辅助智能体", "description": "制定出价策略"},
            {"type": "tax_calculation", "name": "税费测算智能体", "description": "计算各项税费"},
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
