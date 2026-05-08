import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import useAuthStore from '../../../stores/useAuthStore';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { ArrowRight, Lock, Mail } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('admin@housef.vn/manager1@housef.vn');
  const [password, setPassword] = useState('password123');
  const { login, isLoading, error, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  // Redirect if already logged in
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await login(email, password);
    if (success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
        <div className="absolute -top-1/4 -right-1/4 w-1/2 h-full bg-primary/10 blur-[150px] skew-y-12"></div>
        <div className="absolute -bottom-1/4 -left-1/4 w-1/2 h-full bg-surface-container-low blur-[100px] -skew-y-12"></div>
      </div>

      <div className="w-full max-w-lg z-10">
        <div className="text-center mb-16">
          <h1 className="text-primary font-black tracking-tighter text-4xl mb-2 uppercase">Housef</h1>
          <p className="text-[0.6875rem] font-bold text-on-surface-variant uppercase tracking-[0.3em]">Architectural OS</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-surface-container-low p-12 border border-outline-variant/10 shadow-2xl relative">
          
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent"></div>

          <h2 className="text-2xl font-bold tracking-tight text-on-surface mb-2">Cổng Truy Cập Hệ Thống</h2>
          <p className="text-on-surface-variant text-sm mb-8">Yêu cầu xác thực bảo mật.</p>

          {error && (
            <div className="mb-6 p-4 bg-error/10 border border-error/20 text-error text-[0.6875rem] font-bold uppercase tracking-widest text-center">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <Input 
              label="Địa chỉ Email"
              type="email"
              icon={Mail}
              placeholder="admin@housef.vn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            
            <Input 
              label="Mật khẩu"
              type="password"
              icon={Lock}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="mt-12">
            <Button 
              type="submit" 
              className="w-full relative group overflow-hidden" 
              size="lg"
              disabled={isLoading}
            >
              <div className="absolute inset-0 w-0 bg-primary-dim group-hover:w-full transition-all duration-500 ease-out z-0"></div>
              <span className="relative z-10 flex items-center justify-center">
                {isLoading ? 'Đang xác thực...' : 'Đăng Nhập'}
                {!isLoading && <ArrowRight size={18} className="ml-3 group-hover:translate-x-1 cubic-transition" />}
              </span>
            </Button>
          </div>
        </form>

        <div className="text-center mt-12">
          <p className="text-[10px] text-on-surface-variant uppercase tracking-[0.2em] font-medium">
             Dành cho nhân sự được cấp phép. <br/> Mọi truy cập đều được giám sát.
          </p>
        </div>
      </div>
    </div>
  );
}
