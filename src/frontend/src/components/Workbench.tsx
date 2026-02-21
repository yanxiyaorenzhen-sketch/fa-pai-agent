import React from 'react';
import { motion } from 'motion/react';
import { LayoutDashboard, Clock, Star, ChevronRight, Search, Filter, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Property, MOCK_PROPERTIES } from '../types';
import { cn } from '../lib/utils';

interface WorkbenchProps {
  onSelectProperty: (property: Property) => void;
}

export const Workbench: React.FC<WorkbenchProps> = ({ onSelectProperty }) => {
  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar bg-slate-50 dark:bg-background-dark">
      <div className="max-w-7xl mx-auto p-8 space-y-8">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-3xl font-black">我的工作台</h2>
            <p className="text-slate-500">管理您的研判任务与意向房源</p>
          </div>
          <div className="flex gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                className="pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:ring-2 focus:ring-primary transition-all w-64" 
                placeholder="搜索房源地址、案号..."
              />
            </div>
            <button className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 hover:text-primary transition-colors">
              <Filter size={20} />
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="size-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-4">
              <Clock size={24} />
            </div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">正在研判中</p>
            <p className="text-3xl font-black">2 <span className="text-sm font-normal text-slate-400">套</span></p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="size-12 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500 mb-4">
              <Star size={24} />
            </div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">我的关注</p>
            <p className="text-3xl font-black">15 <span className="text-sm font-normal text-slate-400">套</span></p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="size-12 bg-green-500/10 rounded-2xl flex items-center justify-center text-green-500 mb-4">
              <ShieldCheck size={24} />
            </div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">已解锁报告</p>
            <p className="text-3xl font-black">12 <span className="text-sm font-normal text-slate-400">份</span></p>
          </div>
          <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="size-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-500 mb-4">
              <LayoutDashboard size={24} />
            </div>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">累计研判</p>
            <p className="text-3xl font-black">48 <span className="text-sm font-normal text-slate-400">份</span></p>
          </div>
        </div>

        {/* Main Content Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Tasks */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Clock className="text-primary" size={20} />
              最近研判任务
            </h3>
            <div className="space-y-4">
              {[
                { id: '1', title: '静安区 巨鹿路 888 号老洋房', status: 'analyzing', progress: 65, time: '3分钟前', unlocked: false },
                { id: '2', title: '浦东新区 陆家嘴壹号院 3 号楼', status: 'completed', time: '2小时前', unlocked: true },
                { id: '3', title: '徐汇区 湖南路 120 号独栋', status: 'completed', time: '昨天', unlocked: false },
              ].map((task, i) => (
                <div 
                  key={i} 
                  onClick={() => task.status === 'completed' && onSelectProperty(MOCK_PROPERTIES[0])}
                  className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-primary/50 transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "size-2 rounded-full",
                        task.status === 'analyzing' ? "bg-primary animate-pulse" : "bg-green-500"
                      )} />
                      <h4 className="font-bold text-sm group-hover:text-primary transition-colors">{task.title}</h4>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase">{task.time}</span>
                  </div>
                  {task.status === 'analyzing' ? (
                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] font-bold text-slate-500">
                        <span>正在穿透债权关系...</span>
                        <span>{task.progress}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${task.progress}%` }}
                          className="h-full bg-primary"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-green-500/10 text-green-500 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">研判已完成</span>
                        {task.unlocked && (
                          <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold uppercase tracking-widest flex items-center gap-1">
                            <ShieldCheck size={10} /> 完整报告已解锁
                          </span>
                        )}
                      </div>
                      <button className="text-[10px] font-black text-primary flex items-center gap-1 hover:underline">
                        查看报告 <ArrowUpRight size={12} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Saved Properties */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Star className="text-amber-500" size={20} />
              我的关注 (意向房源)
            </h3>
            <div className="grid grid-cols-1 gap-4">
              {[
                { id: '1', title: '汤臣一品 顶层复式', price: '¥1.2亿', tag: '高关注', img: 'https://picsum.photos/seed/p1/400/300' },
                { id: '2', title: '古北壹号 景观大宅', price: '¥8,500万', tag: '降价中', img: 'https://picsum.photos/seed/p2/400/300' },
              ].map((prop, i) => (
                <div 
                  key={i} 
                  onClick={() => onSelectProperty(MOCK_PROPERTIES[0])}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex group hover:border-primary/50 transition-all cursor-pointer"
                >
                  <div className="w-32 h-full shrink-0 relative overflow-hidden">
                    <img src={prop.img} alt={prop.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute top-2 left-2 bg-black/50 backdrop-blur-md text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-widest">
                      {prop.tag}
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-sm mb-1">{prop.title}</h4>
                      <p className="text-primary font-black text-sm">{prop.price}</p>
                    </div>
                    <div className="flex justify-end">
                      <button className="size-8 bg-slate-50 dark:bg-slate-800 rounded-lg flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors">
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full py-3 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-xs font-bold hover:border-primary/50 hover:text-primary transition-all">
              + 关注更多房源
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
