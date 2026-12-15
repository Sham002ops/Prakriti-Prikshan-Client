import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from './Button';

const Header = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/signin', { replace: true });
  };

  return (
    <header className="w-full bg-gradient-to-r from-emerald-700 to-emerald-900 p-4 shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="Prakriti Parikshan logo" className="w-16 h-14 object-contain" />
          <div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white">
              Prakriti Parikshan
            </h1>
            {user?.username && (
              <p className="text-xs text-emerald-200/80">Signed in as {user.username}</p>
            )}
          </div>
        </div>
        <Button
          variant="primary"
          size="md"
          text="Logout"
          transition="4"
          onClick={handleLogout}
        />
      </div>
    </header>
  );
};

export default Header;
