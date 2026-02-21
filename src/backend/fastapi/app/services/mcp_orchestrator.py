"""
MCP (Multi-Agent Control Protocol) 调度引擎
负责任务拆解、智能路由、执行监控、异常兜底、数据互通、结果合并
"""
from typing import Dict, Any, List, Optional, AsyncGenerator
import asyncio
import json
import time
from datetime import datetime
from enum import Enum
from pydantic import BaseModel
from app.services.pdf_parser import PdfParserService
from app.services.link_parser import LinkParserService
from app.services.risk_assessment import RiskAssessmentService
from app.services.valuation import ValuationService
from app.services.bidding_strategy import BiddingStrategyService
from app.services.tax_calculation import TaxCalculationService


class TaskStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    SUCCESS = "success"
    FAILED = "failed"
    RETRYING = "retrying"


class TaskResult(BaseModel):
    agentType: str
    status: TaskStatus
    result: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    startTime: float
    endTime: Optional[float] = None
    retryCount: int = 0


class McpTask(BaseModel):
    taskId: str
    status: TaskStatus
    subTasks: List[TaskResult]
    createdAt: float
    completedAt: Optional[float] = None


class McpOrchestrator:
    """MCP调度引擎"""
    
    def __init__(self):
        # 初始化6大子智能体
        self.agents = {
            'pdf_parser': PdfParserService(),
            'link_parser': LinkParserService(),
            'risk_assessment': RiskAssessmentService(),
            'valuation': ValuationService(),
            'bidding_strategy': BiddingStrategyService(),
            'tax_calculation': TaxCalculationService(),
        }
        
        # 任务缓存
        self.tasks: Dict[str, McpTask] = {}
        
        # 最大重试次数
        self.max_retries = 2
        
        # 任务超时时间(秒)
        self.task_timeout = 60
    
    async def create_task(self, task_id: str) -> McpTask:
        """创建任务"""
        task = McpTask(
            taskId=task_id,
            status=TaskStatus.PENDING,
            subTasks=[
                TaskResult(agentType=agent_type, status=TaskStatus.PENDING, startTime=0)
                for agent_type in ['pdf_parser', 'link_parser', 'risk_assessment', 'valuation', 'bidding_strategy', 'tax_calculation']
            ],
            createdAt=time.time()
        )
        self.tasks[task_id] = task
        return task
    
    async def execute_subtask(
        self, 
        task_id: str, 
        agent_type: str, 
        input_data: Dict[str, Any],
        retry_count: int = 0
    ) -> TaskResult:
        """执行子任务"""
        start_time = time.time()
        
        # 更新任务状态
        if task_id in self.tasks:
            for subtask in self.tasks[task_id].subTasks:
                if subtask.agentType == agent_type:
                    subtask.status = TaskStatus.RUNNING
                    subtask.startTime = start_time
                    break
        
        try:
            # 获取对应的智能体服务
            agent = self.agents.get(agent_type)
            if not agent:
                raise ValueError(f"Unknown agent type: {agent_type}")
            
            # 执行任务
            if agent_type == 'pdf_parser':
                result = await agent.parse(input_data.get('pdfContent', ''))
            elif agent_type == 'link_parser':
                result = await agent.parse(
                    input_data.get('sourceUrl', ''),
                    input_data.get('sourceType', 'ali')
                )
            elif agent_type == 'risk_assessment':
                result = await agent.assess(input_data)
            elif agent_type == 'valuation':
                result = await agent.estimate(input_data)
            elif agent_type == 'bidding_strategy':
                result = await agent.calculate(input_data)
            elif agent_type == 'tax_calculation':
                result = await agent.calculate(input_data)
            else:
                result = {}
            
            end_time = time.time()
            
            # 更新任务结果
            task_result = TaskResult(
                agentType=agent_type,
                status=TaskStatus.SUCCESS,
                result=result,
                startTime=start_time,
                endTime=end_time,
                retryCount=retry_count
            )
            
            # 更新全局任务状态
            if task_id in self.tasks:
                for i, subtask in enumerate(self.tasks[task_id].subTasks):
                    if subtask.agentType == agent_type:
                        self.tasks[task_id].subTasks[i] = task_result
                        break
            
            return task_result
            
        except Exception as e:
            end_time = time.time()
            error_msg = str(e)
            
            # 重试机制
            if retry_count < self.max_retries:
                # 更新为重试状态
                if task_id in self.tasks:
                    for subtask in self.tasks[task_id].subTasks:
                        if subtask.agentType == agent_type:
                            subtask.status = TaskStatus.RETRYING
                            subtask.retryCount = retry_count + 1
                            break
                
                # 等待后重试
                await asyncio.sleep(1)
                return await self.execute_subtask(task_id, agent_type, input_data, retry_count + 1)
            
            # 重试耗尽，标记为失败
            task_result = TaskResult(
                agentType=agent_type,
                status=TaskStatus.FAILED,
                error=error_msg,
                startTime=start_time,
                endTime=end_time,
                retryCount=retry_count
            )
            
            if task_id in self.tasks:
                for i, subtask in enumerate(self.tasks[task_id].subTasks):
                    if subtask.agentType == agent_type:
                        self.tasks[task_id].subTasks[i] = task_result
                        break
            
            return task_result
    
    async def execute_comprehensive_analysis(
        self,
        task_id: str,
        input_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """执行综合分析 - 顺序执行6大智能体"""
        
        # 创建任务
        task = await self.create_task(task_id)
        
        # 数据共享存储
        shared_data = {}
        
        try:
            # ========== 阶段1: PDF解析 ==========
            if input_data.get('pdfContent'):
                result = await self.execute_subtask(
                    task_id, 'pdf_parser', 
                    {'pdfContent': input_data['pdfContent']}
                )
                if result.status == TaskStatus.SUCCESS and result.result:
                    shared_data.update(result.result)
                task.status = TaskStatus.RUNNING
            
            # ========== 阶段2: 链接解析 ==========
            if input_data.get('sourceUrl'):
                result = await self.execute_subtask(
                    task_id, 'link_parser',
                    {
                        'sourceUrl': input_data['sourceUrl'],
                        'sourceType': input_data.get('sourceType', 'ali')
                    }
                )
                if result.status == TaskStatus.SUCCESS and result.result:
                    shared_data.update(result.result)
                task.status = TaskStatus.RUNNING
            
            # ========== 合并数据 ==========
            combined_data = {**input_data, **shared_data}
            
            # ========== 阶段3: 风险评估 ==========
            result = await self.execute_subtask(
                task_id, 'risk_assessment', combined_data
            )
            risk_result = result.result if result.status == TaskStatus.SUCCESS else {}
            task.status = TaskStatus.RUNNING
            
            # ========== 阶段4: 估值测算 ==========
            result = await self.execute_subtask(
                task_id, 'valuation', combined_data
            )
            valuation_result = result.result if result.status == TaskStatus.SUCCESS else {}
            task.status = TaskStatus.RUNNING
            
            # ========== 阶段5: 竞拍策略 ==========
            result = await self.execute_subtask(
                task_id, 'bidding_strategy',
                {**combined_data, 'riskAssessment': risk_result, 'valuation': valuation_result}
            )
            bidding_result = result.result if result.status == TaskStatus.SUCCESS else {}
            task.status = TaskStatus.RUNNING
            
            # ========== 阶段6: 税费计算 ==========
            result = await self.execute_subtask(
                task_id, 'tax_calculation', combined_data
            )
            tax_result = result.result if result.status == TaskStatus.SUCCESS else {}
            
            # ========== 完成 ==========
            task.status = TaskStatus.SUCCESS
            task.completedAt = time.time()
            
            # 生成报告
            summary = self._generate_summary(risk_result, valuation_result, bidding_result)
            full_report = self._generate_full_report(
                shared_data, risk_result, valuation_result, bidding_result, tax_result
            )
            
            return {
                'taskId': task_id,
                'status': 'completed',
                'summary': summary,
                'fullReport': full_report,
                'aiResults': {
                    'pdfParser': shared_data.get('address') and shared_data,
                    'linkParser': shared_data.get('url') and shared_data,
                    'riskAssessment': risk_result,
                    'valuation': valuation_result,
                    'biddingStrategy': bidding_result,
                    'taxCalculation': tax_result,
                },
                'executionTime': task.completedAt - task.createdAt,
                'subTasks': [
                    {
                        'agentType': st.agentType,
                        'status': st.status.value,
                        'executionTime': (st.endTime - st.startTime) if st.endTime else 0,
                        'retryCount': st.retryCount,
                    }
                    for st in task.subTasks
                ]
            }
            
        except Exception as e:
            task.status = TaskStatus.FAILED
            task.completedAt = time.time()
            
            return {
                'taskId': task_id,
                'status': 'failed',
                'error': str(e),
                'subTasks': [
                    {
                        'agentType': st.agentType,
                        'status': st.status.value,
                        'error': st.error,
                    }
                    for st in task.subTasks
                ]
            }
    
    async def execute_comprehensive_analysis_stream(
        self,
        task_id: str,
        input_data: Dict[str, Any]
    ) -> AsyncGenerator[str, None]:
        """流式输出综合分析进度"""
        
        # 创建任务
        task = await self.create_task(task_id)
        
        # 数据共享存储
        shared_data = {}
        
        try:
            # ========== 阶段1: PDF解析 ==========
            if input_data.get('pdfContent'):
                yield json.dumps({'stage': 'pdf_parser', 'status': 'starting', 'message': '正在解析法院PDF文件...'}) + '\n'
                
                result = await self.execute_subtask(
                    task_id, 'pdf_parser', 
                    {'pdfContent': input_data['pdfContent']}
                )
                
                if result.status == TaskStatus.SUCCESS:
                    shared_data.update(result.result or {})
                    yield json.dumps({'stage': 'pdf_parser', 'status': 'completed', 'message': 'PDF解析完成'}) + '\n'
                else:
                    yield json.dumps({'stage': 'pdf_parser', 'status': 'failed', 'error': result.error}) + '\n'
            
            # ========== 阶段2: 链接解析 ==========
            if input_data.get('sourceUrl'):
                yield json.dumps({'stage': 'link_parser', 'status': 'starting', 'message': '正在抓取法拍链接信息...'}) + '\n'
                
                result = await self.execute_subtask(
                    task_id, 'link_parser',
                    {
                        'sourceUrl': input_data['sourceUrl'],
                        'sourceType': input_data.get('sourceType', 'ali')
                    }
                )
                
                if result.status == TaskStatus.SUCCESS:
                    shared_data.update(result.result or {})
                    yield json.dumps({'stage': 'link_parser', 'status': 'completed', 'message': '链接抓取完成'}) + '\n'
                else:
                    yield json.dumps({'stage': 'link_parser', 'status': 'failed', 'error': result.error}) + '\n'
            
            # 合并数据
            combined_data = {**input_data, **shared_data}
            
            # ========== 阶段3: 风险评估 ==========
            yield json.dumps({'stage': 'risk_assessment', 'status': 'starting', 'message': '正在穿透债权关系，分析风险...'}) + '\n'
            
            result = await self.execute_subtask(task_id, 'risk_assessment', combined_data)
            risk_result = result.result if result.status == TaskStatus.SUCCESS else {}
            
            if result.status == TaskStatus.SUCCESS:
                yield json.dumps({
                    'stage': 'risk_assessment', 
                    'status': 'completed', 
                    'message': f'风险评估完成，等级: {risk_result.get("riskLevel", "待评估")}'
                }) + '\n'
            else:
                yield json.dumps({'stage': 'risk_assessment', 'status': 'failed', 'error': result.error}) + '\n'
            
            # ========== 阶段4: 估值测算 ==========
            yield json.dumps({'stage': 'valuation', 'status': 'starting', 'message': '正在测算成交价区间和可贷款额度...'}) + '\n'
            
            result = await self.execute_subtask(task_id, 'valuation', combined_data)
            valuation_result = result.result if result.status == TaskStatus.SUCCESS else {}
            
            if result.status == TaskStatus.SUCCESS:
                price_range = valuation_result.get('priceRange', {})
                yield json.dumps({
                    'stage': 'valuation', 
                    'status': 'completed', 
                    'message': f'估值完成: {price_range.get("min", 0)}-{price_range.get("max", 0)}万'
                }) + '\n'
            else:
                yield json.dumps({'stage': 'valuation', 'status': 'failed', 'error': result.error}) + '\n'
            
            # ========== 阶段5: 竞拍策略 ==========
            yield json.dumps({'stage': 'bidding_strategy', 'status': 'starting', 'message': '正在制定竞拍策略...'}) + '\n'
            
            result = await self.execute_subtask(
                task_id, 'bidding_strategy',
                {**combined_data, 'riskAssessment': risk_result, 'valuation': valuation_result}
            )
            bidding_result = result.result if result.status == TaskStatus.SUCCESS else {}
            
            if result.status == TaskStatus.SUCCESS:
                yield json.dumps({
                    'stage': 'bidding_strategy', 
                    'status': 'completed', 
                    'message': f'策略制定完成，推荐价位: {bidding_result.get("recommendedPrice", 0)}万'
                }) + '\n'
            else:
                yield json.dumps({'stage': 'bidding_strategy', 'status': 'failed', 'error': result.error}) + '\n'
            
            # ========== 阶段6: 税费计算 ==========
            yield json.dumps({'stage': 'tax_calculation', 'status': 'starting', 'message': '正在计算各项税费...'}) + '\n'
            
            result = await self.execute_subtask(task_id, 'tax_calculation', combined_data)
            tax_result = result.result if result.status == TaskStatus.SUCCESS else {}
            
            if result.status == TaskStatus.SUCCESS:
                total_tax = tax_result.get('totalTax', 0)
                yield json.dumps({
                    'stage': 'tax_calculation', 
                    'status': 'completed', 
                    'message': f'税费计算完成，总计: {total_tax:.0f}元'
                }) + '\n'
            else:
                yield json.dumps({'stage': 'tax_calculation', 'status': 'failed', 'error': result.error}) + '\n'
            
            # ========== 完成 ==========
            task.status = TaskStatus.SUCCESS
            task.completedAt = time.time()
            
            summary = self._generate_summary(risk_result, valuation_result, bidding_result)
            full_report = self._generate_full_report(
                shared_data, risk_result, valuation_result, bidding_result, tax_result
            )
            
            # 返回最终结果
            yield json.dumps({
                'stage': 'completed',
                'status': 'completed',
                'summary': summary,
                'fullReport': full_report,
                'aiResults': {
                    'riskAssessment': risk_result,
                    'valuation': valuation_result,
                    'biddingStrategy': bidding_result,
                    'taxCalculation': tax_result,
                },
                'executionTime': task.completedAt - task.createdAt
            }) + '\n'
            
        except Exception as e:
            yield json.dumps({'stage': 'error', 'status': 'failed', 'error': str(e)}) + '\n'
    
    def get_task_status(self, task_id: str) -> Optional[Dict[str, Any]]:
        """获取任务状态"""
        if task_id not in self.tasks:
            return None
        
        task = self.tasks[task_id]
        return {
            'taskId': task.taskId,
            'status': task.status.value,
            'subTasks': [
                {
                    'agentType': st.agentType,
                    'status': st.status.value,
                    'error': st.error,
                    'executionTime': (st.endTime - st.startTime) if st.endTime else None,
                }
                for st in task.subTasks
            ],
            'createdAt': task.createdAt,
            'completedAt': task.completedAt,
        }
    
    def _generate_summary(self, risk_result: Dict, valuation_result: Dict, bidding_result: Dict) -> str:
        """生成简短总结"""
        risk_level = risk_result.get("riskLevel", "中等")
        price_range = valuation_result.get("priceRange", {})
        
        return f"""【法拍房分析简报】

🏠 风险等级：{risk_level}

💰 估值区间：{price_range.get('min', '待评估')}万 - {price_range.get('max', '待评估')}万

🎯 推荐出价：{bidding_result.get('recommendedPrice', '待评估')}万

⚠️ 核心风险：{', '.join(risk_result.get('mainRisks', ['暂无']))}

建议：{bidding_result.get('advice', '请查看完整报告')}

*完整报告需解锁查看"""

    def _generate_full_report(
        self, 
        basic_info: Dict,
        risk_result: Dict, 
        valuation_result: Dict, 
        bidding_result: Dict,
        tax_result: Dict
    ) -> str:
        """生成完整报告"""
        return f"""# 法拍房深度分析报告

## 一、基础信息
- 地址：{basic_info.get('address', '待提取')}
- 面积：{basic_info.get('area', '待评估')}㎡
- 法院：{basic_info.get('court', '待获取')}
- 来源：{basic_info.get('source', '待获取')}

## 二、风险评估
### 风险等级：{risk_result.get('riskLevel', '中等')}
### 风险因素：
{chr(10).join([f"- {r}" for r in risk_result.get('riskFactors', [])])}

### 过户可行性：{risk_result.get('transferFeasibility', '待评估')}
### 腾退难度：{risk_result.get('evictionDifficulty', '待评估')}
### 贷款可行性：{risk_result.get('loanFeasibility', '待评估')}
### 建议：
{chr(10).join([f"- {r}" for r in risk_result.get('recommendations', [])])}

## 三、估值分析
### 估值区间：{valuation_result.get('priceRange', {})}
### 市场参考价：{valuation_result.get('marketPrice', '待评估')}万
### 银行评估价：{valuation_result.get('bankPrice', '待评估')}万
### 可贷款额度：
- 首套：{valuation_result.get('loanAmount', {}).get('firstHome', '待评估')}万
- 二套：{valuation_result.get('loanAmount', {}).get('secondHome', '待评估')}万

## 四、竞拍策略
### 推荐心理价位：{bidding_result.get('recommendedPrice', '待评估')}万
### 出价策略：{bidding_result.get('strategy', '待评估')}
### 竞价区间：
- 安全：{bidding_result.get('biddingRange', {}).get('safe', '待评估')}万
- 推荐：{bidding_result.get('biddingRange', {}).get('recommended', '待评估')}万
- 极限：{bidding_result.get('biddingRange', {}).get('max', '待评估')}万

### 出价时机：{bidding_result.get('timingAdvice', '待评估')}
### 风险提示：
{chr(10).join([f"- {r}" for r in bidding_result.get('riskWarnings', [])])}

## 五、税费测算
### 税费总额：{tax_result.get('totalTax', '待评估')}元
### 各项税费明细：
{chr(10).join([f"- {k}: {v}元" for k, v in tax_result.get('taxBreakdown', {}).items()])}

---
*本报告由AI生成，仅供参考*
"""


# 全局MCP调度器实例
mcp_orchestrator = McpOrchestrator()
