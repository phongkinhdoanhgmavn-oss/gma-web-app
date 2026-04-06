"use client";

import React, { useState, useMemo } from 'react';
import { 
  ChevronRight, 
  CreditCard, 
  Landmark, 
  Banknote, 
  ArrowLeft, 
  Percent, 
  Calculator, 
  PhoneCall, 
  CheckCircle2,
  Sparkles,
  Send,
  Loader2,
  BookOpen,
  Receipt,
  ArrowDownToLine,
  Info,
  MapPin,
  Phone
} from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { FloatingChatbot } from '@/components/FloatingChatbot';
import { cn } from '@/lib/utils';

type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
  details: string[];
};

type Policy = {
  title: string;
  discountLabel: string;
  discountValue: number; // Decimal percentage (e.g. 0.05 for 5%)
  conditions: string[];
  example?: string;
};

const products: Product[] = [
  {
    id: 'memohack',
    name: 'Memohack',
    price: 42500000,
    description: 'Chương trình phát triển trí tuệ toàn diện dành cho trẻ em.',
    details: [
      'Memoschool: 48 buổi/ 1 năm (90p/1 b)',
      'Memohack: 96 bài / 1 năm ( 40p/ 1b)',
      'Tặng ngay gói "Đo sóng não" trị giá 1,000,000',
      'Tặng ngay gói "Parent hack" trị giá 10,000,000'
    ]
  },
  {
    id: 'hyperhack',
    name: 'Hyperhack',
    price: 13000000,
    description: 'Chương trình rèn luyện kỹ năng cao cấp trong 2 tháng.',
    details: [
      'Thời lượng: 2 tháng tập trung',
      'Huấn luyện trực tiếp cùng chuyên gia',
      'Tối ưu hóa khả năng ghi nhớ'
    ]
  },
  {
    id: 'offline',
    name: 'Suất học Offline',
    price: 5500000,
    description: 'Dành cho học viên muốn trải nghiệm môi trường học tập trực tiếp.',
    details: [
      'Giá bao gồm 1 bé trong 48 buổi học',
      'Mua lẻ: 300k/ 1 buổi/ 1 bé',
      'Tối đa 3 bé mua thêm',
      'Đã bao gồm: Học liệu trị giá 1,000,000'
    ]
  }
];

const policies: Policy[] = [
  {
    title: 'Mua chung 2 tài khoản',
    discountLabel: 'Giảm 5%',
    discountValue: 0.05,
    conditions: [
      'Thanh toán đồng thời 2 tài khoản',
      'Không tính lũy kế cho tài khoản mua sau'
    ],
    example: 'Khách hàng A & B cùng mua sẽ được giảm giá ngay.'
  },
  {
    title: 'Mua chung 3 tài khoản',
    discountLabel: 'Giảm 10%',
    discountValue: 0.10,
    conditions: [
      'Thanh toán đồng thời 3 tài khoản',
      'Ưu đãi cao nhất hiện nay'
    ]
  }
];

export default function GMAWebApp() {
  const [view, setView] = useState('welcome');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Installment States
  const [installmentAmount, setInstallmentAmount] = useState('');
  const [installmentMonth, setInstallmentMonth] = useState(6);
  const [installmentResult, setInstallmentResult] = useState<{ monthly: number; total: number; fee: number } | null>(null);
  
  // Policy Calculator States
  const [policyCalcAmount, setPolicyCalcAmount] = useState('');
  const [selectedPolicyIdx, setSelectedPolicyIdx] = useState(0);

  // AI Assistant States
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const formatPrice = (num: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  const calculateInstallment = () => {
    const amount = parseFloat(installmentAmount.replace(/,/g, ''));
    if (!amount || amount <= 0) return;
    
    // Tỷ lệ phí tổng (Phí quẹt thẻ + Phí chuyển đổi) dựa trên bảng mới
    let totalFeeRate = 0.07; // Mặc định 6 tháng là 7%
    if (installmentMonth === 3) totalFeeRate = 0.05;
    else if (installmentMonth === 6) totalFeeRate = 0.07;
    else if (installmentMonth === 9) totalFeeRate = 0.09;
    else if (installmentMonth === 12) totalFeeRate = 0.11;

    const totalFee = amount * totalFeeRate;
    const totalPayable = amount + totalFee;
    
    setInstallmentResult({
      monthly: Math.round(totalPayable / installmentMonth),
      total: Math.round(totalPayable),
      fee: Math.round(totalFee)
    });
  };

  const policyCalculation = useMemo(() => {
    const amount = parseFloat(policyCalcAmount.replace(/\D/g, '')) || 0;
    const policy = policies[selectedPolicyIdx];
    const discountAmount = amount * (policy?.discountValue || 0);
    const finalAmount = amount - discountAmount;
    return {
      original: amount,
      discountPercent: (policy?.discountValue || 0) * 100,
      discountAmount,
      finalAmount
    };
  }, [policyCalcAmount, selectedPolicyIdx]);

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim()) return;
    setIsAiLoading(true);
    setAiAnswer(null);
    try {
      const res = await fetch('/api/ai/clarify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: aiQuestion, products, policies }),
      });
      const data = await res.json();
      setAiAnswer(data.answer);
    } catch (err) {
      setAiAnswer("Xin lỗi, hệ thống AI đang bận. Vui lòng thử lại sau.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const vietqr = PlaceHolderImages.find(img => img.id === 'vietqr-placeholder');
  const childrenImage = PlaceHolderImages.find(img => img.id === 'happy-children');

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-body relative overflow-x-hidden">
      
      {/* Background Decor */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden opacity-10">
        <div className="absolute inset-0">
          <Image 
            src={childrenImage?.imageUrl || ""} 
            alt="Happy Children Background" 
            fill 
            className="object-cover"
            data-ai-hint="happy children"
          />
        </div>
        <div className="absolute inset-0 bg-white/40 mix-blend-overlay"></div>
      </div>

      {/* App Content Area */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8 md:py-12 relative z-10">
        
        {/* Branding Title */}
        <div className="mb-12 text-center animate-in fade-in duration-1000">
          <h1 className="text-4xl md:text-6xl font-black text-primary font-headline uppercase tracking-tight mb-2 drop-shadow-sm">
            GMA VN - Học viện trí tuệ Thiên Tài
          </h1>
          <p className="text-slate-400 font-medium tracking-[0.2em] uppercase text-xs md:text-sm">
            Khai phá tiềm năng • Kiến tạo tương lai
          </p>
        </div>

        {/* Dynamic View Engine */}
        <div className="bg-white/95 backdrop-blur-sm rounded-[2.5rem] shadow-2xl shadow-orange-900/10 border border-slate-100 p-6 md:p-10 min-h-[550px]">
          
          {/* Navigation Controls */}
          {view !== 'welcome' && (
            <div className="mb-8 flex items-center justify-between">
              <Button 
                variant="ghost" 
                onClick={() => {
                  if (['payment_cash', 'payment_transfer', 'payment_installment'].includes(view)) setView('checkout_method');
                  else if (view === 'checkout_method') setView('product_select');
                  else setView('welcome');
                }}
                className="rounded-xl hover:bg-orange-50 text-slate-600 font-bold"
              >
                <ArrowLeft className="mr-2 h-5 w-5" /> Quay lại
              </Button>
              <Badge variant="outline" className="border-orange-200 text-primary font-black px-4 py-1 uppercase tracking-tighter">
                {view.replace('_', ' ')}
              </Badge>
            </div>
          )}

          {/* WELCOME VIEW */}
          {view === 'welcome' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="text-center mb-10">
                <h2 className="text-2xl md:text-4xl font-black text-slate-800 uppercase tracking-tight mb-4">
                  Tra cứu <span className="text-primary">Khóa học</span> và các <span className="text-primary">chính sách</span>
                </h2>
                <div className="h-1.5 w-24 bg-primary mx-auto rounded-full mb-8"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="hover:border-primary transition-all cursor-pointer shadow-none hover:shadow-xl border-2 border-slate-50 group bg-slate-50/50 rounded-[2rem]" onClick={() => setView('product_select')}>
                  <CardContent className="pt-10 pb-8 flex flex-col items-center">
                    <div className="w-20 h-20 bg-primary/10 text-primary rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                      <BookOpen size={40} />
                    </div>
                    <h3 className="font-black text-xl mb-2 text-slate-800">Khóa Học</h3>
                    <p className="text-sm text-slate-400 text-center px-4">Khám phá các chương trình đào tạo trí tuệ</p>
                  </CardContent>
                </Card>

                <Card className="hover:border-primary transition-all cursor-pointer shadow-none hover:shadow-xl border-2 border-slate-50 group bg-slate-50/50 rounded-[2rem]" onClick={() => setView('policies')}>
                  <CardContent className="pt-10 pb-8 flex flex-col items-center">
                    <div className="w-20 h-20 bg-accent/10 text-accent rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                      <Percent size={40} />
                    </div>
                    <h3 className="font-black text-xl mb-2 text-slate-800">Chính Sách</h3>
                    <p className="text-sm text-slate-400 text-center px-4">Ưu đãi mua chung và khuyến mãi mới</p>
                  </CardContent>
                </Card>

                <Card className="hover:border-primary transition-all cursor-pointer shadow-none hover:shadow-xl border-2 border-slate-50 group bg-slate-50/50 rounded-[2rem]" onClick={() => setView('ai_assistant')}>
                  <CardContent className="pt-10 pb-8 flex flex-col items-center">
                    <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                      <Sparkles size={40} />
                    </div>
                    <h3 className="font-black text-xl mb-2 text-slate-800">Hỏi Đáp AI</h3>
                    <p className="text-sm text-slate-400 text-center px-4">Trợ lý ảo giải đáp thắc mắc 24/7</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* PRODUCT SELECT VIEW */}
          {view === 'product_select' && (
            <div className="animate-in slide-in-from-right duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((p) => (
                  <Card key={p.id} className="overflow-hidden border-2 border-slate-50 hover:border-primary/30 transition-all rounded-[2rem] group bg-white shadow-sm hover:shadow-md">
                    <CardContent className="p-8">
                      <div className="mb-6">
                        <h3 className="text-xl font-black text-slate-800 group-hover:text-primary transition-colors mb-2 uppercase tracking-tight">{p.name}</h3>
                        <div className="text-3xl font-black text-primary">{formatPrice(p.price)}</div>
                      </div>
                      <div className="space-y-3 mb-8">
                        {p.details.slice(0, 4).map((detail, idx) => (
                          <div key={idx} className="flex items-start gap-3 text-sm text-slate-500 font-medium">
                            <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                            <span>{detail}</span>
                          </div>
                        ))}
                      </div>
                      <Button 
                        className="w-full h-14 rounded-2xl font-black text-lg transition-transform active:scale-95 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/10"
                        onClick={() => { setSelectedProduct(p); setView('checkout_method'); }}
                      >
                        Đăng ký học ngay
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* POLICIES VIEW with Calculator */}
          {view === 'policies' && (
            <div className="animate-in fade-in duration-500 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {policies.map((policy, idx) => (
                  <Card key={idx} className="rounded-[2rem] border-2 border-orange-50 bg-orange-50/10 hover:border-primary/20 transition-all">
                    <CardContent className="p-8">
                      <Badge className="mb-4 bg-accent font-black text-sm px-4 py-1">{policy.discountLabel}</Badge>
                      <h3 className="text-2xl font-black text-slate-800 mb-4">{policy.title}</h3>
                      <ul className="space-y-3 mb-6">
                        {policy.conditions.map((c, i) => (
                          <li key={i} className="flex gap-3 text-sm text-slate-500 font-medium">
                            <span className="text-primary font-black">•</span> {c}
                          </li>
                        ))}
                      </ul>
                      {policy.example && (
                        <div className="p-4 bg-white rounded-2xl text-xs text-slate-400 italic border border-slate-100 shadow-sm">
                          <span className="font-bold text-slate-500 not-italic uppercase mr-2">Ví dụ:</span>
                          {policy.example}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Policy Calculator Section */}
              <Card className="rounded-[2.5rem] border-2 border-primary/20 shadow-xl overflow-hidden bg-slate-50/50">
                <CardHeader className="bg-primary text-white p-8">
                  <div className="flex items-center gap-3">
                    <Calculator className="h-8 w-8" />
                    <CardTitle className="text-2xl font-black uppercase tracking-tight">Công cụ tính phí nhanh</CardTitle>
                  </div>
                  <p className="text-white/80 text-sm font-medium mt-1 italic">Nhập giá khóa học để xem ưu đãi tiết kiệm được</p>
                </CardHeader>
                <CardContent className="p-8 md:p-10">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    {/* Left: Inputs */}
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Số tiền khóa học (VND)</label>
                        <Input 
                          placeholder="Ví dụ: 42,500,000"
                          value={policyCalcAmount}
                          onChange={(e) => setPolicyCalcAmount(e.target.value.replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ","))}
                          className="h-16 rounded-2xl border-2 border-slate-200 focus:border-primary font-black text-2xl text-slate-800 bg-white px-6 shadow-sm"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Chọn gói mua chung</label>
                        <div className="grid grid-cols-2 gap-3">
                          {policies.map((p, idx) => (
                            <Button
                              key={idx}
                              variant={selectedPolicyIdx === idx ? 'default' : 'outline'}
                              onClick={() => setSelectedPolicyIdx(idx)}
                              className={cn(
                                "h-14 rounded-2xl font-bold transition-all border-2",
                                selectedPolicyIdx === idx 
                                  ? "bg-primary border-primary shadow-lg shadow-primary/20" 
                                  : "border-slate-200 bg-white text-slate-500 hover:border-primary/50"
                              )}
                            >
                              {p.title}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right: Results */}
                    <div className="bg-white rounded-[2rem] p-8 border-2 border-slate-100 shadow-inner space-y-6 flex flex-col justify-center">
                      <div className="flex justify-between items-center text-slate-400 text-sm font-bold uppercase tracking-wider">
                        <span>Giá gốc</span>
                        <span className="line-through">{formatPrice(policyCalculation.original)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <div className="flex flex-col">
                          <span className="text-slate-400 text-sm font-bold uppercase tracking-wider">Tiết kiệm ({policyCalculation.discountPercent}%)</span>
                          <span className="text-accent font-black text-xl flex items-center gap-2">
                            <ArrowDownToLine size={20} /> -{formatPrice(policyCalculation.discountAmount)}
                          </span>
                        </div>
                        <div className="bg-accent/10 p-3 rounded-2xl">
                          <Percent size={24} className="text-accent" />
                        </div>
                      </div>

                      <div className="pt-6 border-t-2 border-dashed border-slate-100">
                        <p className="text-slate-500 text-xs font-black uppercase tracking-widest mb-2">Tổng số tiền cần thanh toán</p>
                        <div className="flex items-baseline gap-2">
                          <span className="text-4xl font-black text-primary font-headline">
                            {formatPrice(policyCalculation.finalAmount)}
                          </span>
                          <span className="text-xs text-slate-400 font-bold">/ tài khoản</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* CHECKOUT METHOD VIEW */}
          {view === 'checkout_method' && (
            <div className="max-w-2xl mx-auto animate-in fade-in duration-500">
              <div className="bg-slate-50 p-8 rounded-[2.5rem] mb-10 border border-slate-100 flex justify-between items-center shadow-inner">
                <div>
                  <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Đăng ký khóa học</p>
                  <h3 className="text-2xl font-black text-slate-800">{selectedProduct?.name}</h3>
                </div>
                <span className="text-2xl font-black text-primary">{formatPrice(selectedProduct?.price || 0)}</span>
              </div>

              <div className="space-y-4">
                {[
                  { id: 'payment_cash', title: 'Tiền mặt', desc: 'Thanh toán trực tiếp tại văn phòng học viện', icon: <Banknote />, color: 'bg-emerald-50 text-emerald-600' },
                  { id: 'payment_transfer', title: 'Chuyển khoản', desc: 'Quét mã VietQR nhanh chóng, an toàn', icon: <Landmark />, color: 'bg-blue-50 text-blue-600' },
                  { id: 'payment_installment', title: 'Trả góp MPOS', desc: 'Kỳ hạn 3-12 tháng linh hoạt với thẻ tín dụng', icon: <CreditCard />, color: 'bg-indigo-50 text-indigo-600' }
                ].map((item) => (
                  <button 
                    key={item.id}
                    onClick={() => {
                      if (item.id === 'payment_installment') setInstallmentAmount((selectedProduct?.price || 0).toString());
                      setView(item.id);
                    }}
                    className="w-full flex items-center p-6 bg-white border-2 border-slate-100 rounded-[2rem] transition-all hover:border-primary hover:bg-orange-50/30 group shadow-sm hover:shadow-md"
                  >
                    <div className={`w-16 h-16 ${item.color} rounded-2xl flex items-center justify-center mr-6 group-hover:scale-110 transition-transform shadow-sm`}>
                      {React.cloneElement(item.icon as React.ReactElement, { size: 32 })}
                    </div>
                    <div className="text-left">
                      <p className="font-black text-slate-800 text-xl tracking-tight">{item.title}</p>
                      <p className="text-xs text-slate-400 font-medium">{item.desc}</p>
                    </div>
                    <ChevronRight className="ml-auto text-slate-300 group-hover:text-primary transition-colors h-8 w-8" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* CASH VIEW */}
          {view === 'payment_cash' && (
            <div className="max-w-md mx-auto animate-in zoom-in duration-500 text-center py-10">
              <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                <Banknote size={48} />
              </div>
              <div className="bg-white p-10 rounded-[3rem] border-2 border-slate-50 shadow-xl space-y-6">
                <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Thanh toán tiền mặt</h3>
                <p className="text-lg text-slate-600 font-medium leading-relaxed">
                  Ba/ Mẹ vui lòng liên hệ <span className="text-primary font-black">Thầy/ Cô Ban giáo vụ</span> để nhận hỗ trợ trực tiếp ạ.
                </p>
                <div className="h-px w-20 bg-slate-100 mx-auto"></div>
                <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">Cảm ơn Ba/Mẹ</p>
              </div>
            </div>
          )}

          {/* TRANSFER VIEW */}
          {view === 'payment_transfer' && (
            <div className="max-w-md mx-auto animate-in zoom-in duration-500 text-center">
              <div className="bg-white p-8 rounded-[3rem] border-4 border-slate-50 mb-8 inline-block shadow-2xl">
                 <Image 
                  src={vietqr?.imageUrl || ""} 
                  alt="VietQR" 
                  width={240}
                  height={240}
                  className="object-contain"
                />
              </div>
              <div className="space-y-4 text-left bg-slate-50 p-8 rounded-[2rem] mb-8 border border-slate-100">
                <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                  <span className="text-slate-400 text-xs font-black uppercase">Số tiền</span>
                  <span className="text-primary font-black text-2xl">{formatPrice(selectedProduct?.price || 0)}</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                  <span className="text-slate-400 text-xs font-black uppercase">Chủ tài khoản</span>
                  <span className="font-black text-slate-800 text-sm text-right">CÔNG TY CỔ PHẦN GIÁO DỤC GMA VIỆT NAM</span>
                </div>
                <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                  <span className="text-slate-400 text-xs font-black uppercase">Số tài khoản</span>
                  <span className="font-black text-slate-800 text-lg tracking-wider">226661368</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-xs font-black uppercase">Ngân hàng</span>
                  <span className="font-black text-slate-800">MB BANK</span>
                </div>
              </div>
              <div className="bg-primary/10 p-6 rounded-2xl border-2 border-dashed border-primary/30">
                <p className="text-xs text-primary font-black uppercase mb-2">Nội dung chuyển khoản</p>
                <p className="font-black text-xl text-primary uppercase tracking-tight mb-2">Cú pháp : Tên con</p>
                <p className="text-xs text-slate-500 font-medium italic mb-4">
                  (Không cần ghi tên khóa học)
                </p>
                <div className="p-3 bg-white/50 rounded-xl border border-primary/10 text-xs text-slate-600">
                  <span className="font-bold text-primary mr-1">Ví dụ:</span> 
                  Con tên Nguyễn Hải Anh =&gt; Cú pháp: <span className="font-black">NGUYEN HAI ANH</span>
                </div>
              </div>
            </div>
          )}

          {/* INSTALLMENT VIEW */}
          {view === 'payment_installment' && (
            <div className="max-w-xl mx-auto animate-in slide-in-from-right duration-500">
              <div className="space-y-8">
                <div className="space-y-2 text-center">
                  <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tighter">Tính phí trả góp MPOS</h3>
                  <p className="text-sm text-slate-400 font-medium">Hỗ trợ hơn 25 ngân hàng liên kết</p>
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Số tiền đăng ký trả góp</label>
                  <Input 
                    type="text" 
                    value={Number(installmentAmount).toLocaleString('vi-VN')}
                    onChange={(e) => setInstallmentAmount(e.target.value.replace(/\D/g, ''))}
                    className="h-16 rounded-2xl border-2 border-slate-200 focus:border-primary font-black text-3xl text-slate-800 bg-white px-6 shadow-sm"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Kỳ hạn thanh toán</label>
                  <div className="grid grid-cols-4 gap-3">
                    {[3, 6, 9, 12].map((m) => (
                      <Button 
                        key={m}
                        variant={installmentMonth === m ? 'default' : 'outline'}
                        onClick={() => setInstallmentMonth(m)}
                        className={cn(
                          "h-12 rounded-xl font-black border-2 transition-all",
                          installmentMonth === m 
                            ? "bg-primary border-primary shadow-lg shadow-primary/20" 
                            : "border-slate-100 text-slate-400 hover:border-primary/50"
                        )}
                      >
                        {m}T
                      </Button>
                    ))}
                  </div>
                </div>

                <Button onClick={calculateInstallment} className="w-full h-16 rounded-2xl text-xl font-black bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-transform active:scale-95">
                  <Calculator className="mr-3 h-6 w-6" /> Tính toán số tiền hàng tháng
                </Button>

                {installmentResult && (
                  <div className="space-y-6">
                    <div className="text-center p-10 bg-orange-50/50 border-4 border-dashed border-orange-100 rounded-[3rem] animate-in slide-in-from-bottom-4">
                      <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-2">Thanh toán mỗi tháng chỉ</p>
                      <p className="text-5xl font-black text-primary font-headline tracking-tighter">{formatPrice(installmentResult.monthly)}</p>
                      <div className="mt-6 flex justify-center gap-8 text-xs font-bold text-slate-400 uppercase">
                        <div className="flex flex-col gap-1">
                          <span>Tổng phải trả</span>
                          <span className="text-slate-600 font-black">{formatPrice(installmentResult.total)}</span>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span>Phí chuyển đổi</span>
                          <span className="text-slate-600 font-black">{formatPrice(installmentResult.fee)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-blue-50/50 border border-blue-100 p-6 rounded-[2rem] flex items-start gap-4">
                      <Info className="text-blue-500 flex-shrink-0 mt-1" size={24} />
                      <p className="text-sm text-blue-700 font-medium leading-relaxed">
                        Ba/ Mẹ vui lòng liên hệ <span className="font-bold">Thầy/ Cô Ban giáo vụ</span> để nhận chi tiết các khoản phí được cập nhật mới nhất ạ.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* AI ASSISTANT VIEW */}
          {view === 'ai_assistant' && (
            <div className="max-w-3xl mx-auto animate-in fade-in duration-500">
              <div className="text-center mb-10">
                <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-600 px-6 py-2 rounded-full text-sm font-black uppercase tracking-tight mb-4">
                  <Sparkles size={18} /> Hệ thống trí tuệ nhân tạo GMA
                </div>
                <h2 className="text-2xl font-black text-slate-800">"Chào phụ huynh, tôi là trợ lý ảo GMA"</h2>
                <p className="text-slate-400 font-medium mt-1">Tôi có thể giải đáp mọi thắc mắc về khóa học, lộ trình và chính sách của học viện.</p>
              </div>
              
              <form onSubmit={handleAskAi} className="relative mb-10">
                <Input 
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder="Ví dụ: Khóa học Memohack dạy những gì? Có ưu đãi mua chung không?"
                  className="h-20 pr-20 rounded-[1.5rem] border-2 border-slate-100 focus:border-indigo-400 text-xl font-medium shadow-sm"
                />
                <Button type="submit" size="icon" disabled={isAiLoading} className="absolute right-3 top-3 h-14 w-14 rounded-xl bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-100">
                  {isAiLoading ? <Loader2 className="animate-spin" /> : <Send size={24} />}
                </Button>
              </form>

              {aiAnswer && (
                <div className="p-8 bg-slate-50/80 rounded-[2rem] border-2 border-white shadow-xl text-slate-700 leading-relaxed animate-in slide-in-from-bottom-4">
                  <div className="flex items-center gap-2 mb-4 text-indigo-600 font-black text-xs uppercase tracking-widest">
                    <Sparkles size={16} /> Câu trả lời từ GMA Assistant
                  </div>
                  <div className="text-lg font-medium">
                    {aiAnswer}
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer Info */}
        <footer className="mt-16 border-t border-slate-200 pt-10 pb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="space-y-4 text-slate-600">
              <div className="flex items-center gap-3 font-bold text-slate-800">
                <Phone className="h-5 w-5 text-primary" />
                <span>Hotline: 0981 586 907</span>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm leading-relaxed">
                    <span className="font-bold">CS1:</span> NO24 LK829 Khu đất dịch vụ Bờ Hội, La Khê, Hà Đông, Hà Nội
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm leading-relaxed">
                    <span className="font-bold">CS2:</span> Số 21 Trần Kim Xuyến, Yên Hòa, Cầu Giấy, Hà Nội
                  </span>
                </div>
              </div>
            </div>
            <div className="md:text-right flex flex-col justify-end h-full">
              <p className="text-primary font-black text-xl mb-1">GMA VIỆT NAM</p>
              <div className="mt-6">
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">
                  {"Created by VAT GMA VN <3"}
                </p>
              </div>
            </div>
          </div>
        </footer>

      </main>

      <FloatingChatbot />
    </div>
  );
}
