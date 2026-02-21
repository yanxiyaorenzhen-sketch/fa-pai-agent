import React, { useState } from 'react';
import { motion } from 'motion';
import { CreditCard, CheckCircle2, Wallet, QrCode, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { RECHARGE_PACKAGES } from '@/types';
import { useNavigate } from 'react-router-dom';

export const RechargeCenter: React.FC = () => {
  const navigate = useNavigate();
  const [selectedPkg, setSelectedPkg] = useState<string | null>(null);
  const [showQR, setShowQR] = useState(false);

  const handleRecharge = (pkgId: string) => {
    setSelectedPkg(pkgId);
    setShowQR(true);
  };

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar bg-slate-50">
      <div className="max-w-4xl mx-auto p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} className="text-slate-500" />
          </button>
          <div>
            <h2 className="text-3xl font-black">充值中�?/h2>
            <p className="text-slate-500">选择适合您的投资套餐</p>
          </div>
        </div>

        {/* QR Code Payment Modal */}
        {showQR && selectedPkg && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowQR(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative bg-white rounded-3xl p-8 shadow-2xl max-w-md w-full text-center space-y-6"
            >
              <button 
                onClick={() => setShowQR(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600"
              >
                ×
              </button>
              
              <div className="space-y-2">
                <div className="size-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto">
                  <QrCode size={32} className="text-primary" />
                </div>
                <h3 className="text-2xl font-black">微信扫码支付</h3>
                <p className="text-slate-500">请使用微信扫描下方二维码完成支付</p>
              </div>

              <div className="bg-slate-100 p-4 rounded-xl">
                <div className="aspect-square bg-white rounded-lg flex items-center justify-center">
                  <QrCode size={180} className="text-slate-900" />
                </div>
              </div>

              <div className="bg-primary/5 p-4 rounded-xl text-left">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">套餐</span>
                  <span className="font-bold">{RECHARGE_PACKAGES.find(p => p.id === selectedPkg)?.name}</span>
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-slate-500">金额</span>
                  <span className="font-black text-primary text-lg">
                    ¥{RECHARGE_PACKAGES.find(p => p.id === selectedPkg)?.price}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-400">
                支付完成后，积分将自动到账。如有问题请联系客服�?              </p>
            </motion.div>
          </div>
        )}

        {/* Package Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {RECHARGE_PACKAGES.map((pkg) => (
            <motion.div
              key={pkg.id}
              whileHover={{ y: -5 }}
              className={cn(
                "relative bg-white rounded-3xl p-6 border-2 transition-all duration-300",
                pkg.popular ? "border-primary shadow-xl shadow-primary/10" : "border-slate-200 hover:border-primary/50"
              )}
            >
              {pkg.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-black px-4 py-1 rounded-full uppercase tracking-widest">
                  最受欢�?                </div>
              )}
              
              <div className="text-center mb-6">
                <span className="text-xs font-bold text-primary uppercase tracking-widest">{pkg.tag}</span>
                <h3 className="text-xl font-black mt-2">{pkg.name}</h3>
                <div className="mt-4">
                  <span className="text-4xl font-black text-primary">¥{pkg.price}</span>
                  <span className="text-slate-400 text-sm ml-1">/ 套餐</span>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 size={16} className="text-green-500" />
                  <span className="font-medium">{pkg.points} 研判积分</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 size={16} className="text-green-500" />
                  <span className="font-medium">{pkg.reports} 份深度报�?/span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 size={16} className="text-green-500" />
                  <span className="font-medium">全天�?AI 助手咨询</span>
                </div>
              </div>

              <button
                onClick={() => handleRecharge(pkg.id)}
                className={cn(
                  "w-full py-3 rounded-xl font-bold transition-all",
                  pkg.popular 
                    ? "bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20" 
                    : "bg-slate-100 text-slate-900 hover:bg-slate-200"
                )}
              >
                立即购买
              </button>
            </motion.div>
          ))}
        </div>

        {/* Custom Amount */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200">
          <h3 className="text-lg font-bold mb-4">自定义充�?/h3>
          <div className="flex gap-4">
            <input 
              type="number"
              placeholder="输入充值金�?
              className="flex-1 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <button className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-slate-800 transition-colors">
              充�?            </button>
          </div>
          <p className="text-xs text-slate-400 mt-3">
            自定义充值按 1:10 兑换积分（如充�?100 元获�?1000 积分�?          </p>
        </div>

        {/* Payment Methods */}
        <div className="text-center">
          <p className="text-sm text-slate-500 mb-4">其他支付方式</p>
          <div className="flex justify-center gap-6">
            <div className="flex items-center gap-2 text-slate-400">
              <CreditCard size={20} />
              <span className="text-sm">支付�?/span>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <Wallet size={20} />
              <span className="text-sm">银行�?/span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
