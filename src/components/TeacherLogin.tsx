import React, { useState } from 'react';
import { getAdminPassword } from '../utils/storage';
import { ShieldCheck, KeyRound, AlertCircle, ArrowRight, Lock } from 'lucide-react';

interface TeacherLoginProps {
  onLoginSuccess: () => void;
  onCancel: () => void;
}

export const TeacherLogin: React.FC<TeacherLoginProps> = ({
  onLoginSuccess,
  onCancel,
}) => {
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const correctPassword = getAdminPassword();
    if (password === correctPassword) {
      onLoginSuccess();
    } else {
      setErrorMsg('비밀번호가 올바르지 않습니다.');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        
        {/* Top Banner */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-6 text-white text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md mx-auto flex items-center justify-center text-white">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold">교사 관리자 접속</h2>
          <p className="text-xs text-emerald-100">
            실시간 제출 현황 및 성적 통계를 위한 인증이 필요합니다.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="p-6 space-y-5">
          
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-emerald-600" />
              관리자 암호 (Admin Password)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="암호를 입력하세요"
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-900 text-sm transition font-mono"
              autoFocus
              required
            />
            <p className="text-[11px] text-slate-500 pt-1">
              * 선생님 전용 관리자 암호를 입력하여 로그인해 주세요.
            </p>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2 transition"
          >
            대시보드 진입하기
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="text-xs text-slate-500 hover:text-slate-800 underline"
            >
              ← 이전 화면으로 돌아가기
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
