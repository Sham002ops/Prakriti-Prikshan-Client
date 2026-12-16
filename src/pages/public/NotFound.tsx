import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card, CardContent } from '../../components/ui/Card';
import { PublicLayout } from '../../layouts/PublicLayout';

export default function NotFound() {
  return (
    <PublicLayout>
      <div className="max-w-md mx-auto px-4 py-20">
        <Card>
          <CardContent className="p-8 text-center space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#28654D]">404</p>
            <h1 className="text-2xl font-bold text-[#202927]">Page Not Found</h1>
            <p className="text-sm text-[#737E7A]">
              The page you requested does not exist or may have been moved.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link to="/">
                <Button variant="outline">Back Home</Button>
              </Link>
              <Link to="/login">
                <Button variant="dark">Sign In</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </PublicLayout>
  );
}
