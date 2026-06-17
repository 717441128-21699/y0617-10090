import { useState } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { BookOpen, Monitor, User, Menu, X, LogOut, ChevronDown } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

const navLinks = [
  { to: '/', label: '课程大厅', icon: BookOpen },
  { to: '/instructor', label: '讲师工作台', icon: Monitor, role: 'instructor' as const },
  { to: '/profile', label: '个人中心', icon: User },
];

export default function Layout() {
  const location = useLocation();
  const { currentUser, logout, setCurrentUser } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarDropdownOpen, setAvatarDropdownOpen] = useState(false);

  const filteredLinks = navLinks.filter(
    (link) => !link.role || currentUser?.role === link.role
  );

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const demoUsers = [
    { id: '1', email: 'teacher@demo.com', name: '张老师', avatar: '', role: 'instructor' as const },
    { id: '2', email: 'student@demo.com', name: '李同学', avatar: '', role: 'student' as const },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-[#1a1f3a] text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-900/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500">
                <BookOpen className="h-5 w-5 text-white" />
              </div>
              <span className="bg-gradient-to-r from-blue-400 to-blue-600 bg-clip-text text-transparent">
                LiveLearn
              </span>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              {filteredLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setAvatarDropdownOpen(!avatarDropdownOpen)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 transition-colors hover:bg-white/5"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-sm font-bold">
                    {currentUser.name[0]}
                  </div>
                  <span className="text-sm text-gray-300">{currentUser.name}</span>
                  <ChevronDown className="h-4 w-4 text-gray-400" />
                </button>
                {avatarDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 rounded-lg border border-white/10 bg-slate-800/95 py-1 shadow-xl backdrop-blur-xl animate-fade-in">
                    <div className="border-b border-white/10 px-4 py-2">
                      <p className="text-sm font-medium text-white">{currentUser.name}</p>
                      <p className="text-xs text-gray-400">{currentUser.email}</p>
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        setAvatarDropdownOpen(false);
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white"
                    >
                      <LogOut className="h-4 w-4" />
                      退出登录
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {demoUsers.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => setCurrentUser(u)}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-gray-300 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    {u.role === 'instructor' ? '讲师' : '学生'}: {u.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-slate-900/95 px-4 py-3 backdrop-blur-xl md:hidden animate-slide-up">
            <nav className="flex flex-col gap-1">
              {filteredLinks.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.to);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                      active
                        ? 'bg-blue-500/20 text-blue-400'
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3">
              {currentUser ? (
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-300 hover:bg-white/5"
                >
                  <LogOut className="h-4 w-4" />
                  退出登录
                </button>
              ) : (
                demoUsers.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => {
                      setCurrentUser(u);
                      setMobileMenuOpen(false);
                    }}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-gray-300"
                  >
                    {u.role === 'instructor' ? '讲师' : '学生'}: {u.name}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
