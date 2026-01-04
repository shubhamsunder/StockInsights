import { useState } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Card from '../components/common/Card';
import styles from '../styles/Login.module.css';
import { TrendingUp, AlertCircle } from 'lucide-react';

export default function Login() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';

    try {
      await axios.post(endpoint, formData);
      if (isLogin) {
        router.push('/connect');
      } else {
        // After signup, switch to login
        setIsLogin(true);
        alert('Signup successful! Please log in.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred during authentication');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <Card className={styles.loginCard}>
        <div className={styles.header}>
          <div className={styles.iconWrapper}>
            <TrendingUp size={32} color="white" />
          </div>
          <h1>{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
          <p>{isLogin ? 'Sign in to your trading companion' : 'Start your journey with DMAT Advisor'}</p>
        </div>

        {error && (
          <div className={styles.errorBox}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <Input
              label="Full Name"
              name="name"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              required
            />
          )}

          <Input
            label="Email"
            name="email"
            placeholder="your@email.com"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <Input
            label="Password"
            name="password"
            placeholder="••••••••"
            type="password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <Button
            type="submit"
            variant="primary"
            className={styles.submitBtn}
            loading={loading}
          >
            {isLogin ? 'Sign In' : 'Sign Up'}
          </Button>

          <div className={styles.footer}>
            {isLogin && <a href="#" className={styles.link}>Forgot password?</a>}
            <p>
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <a
                href="#"
                className={styles.link}
                onClick={(e) => {
                  e.preventDefault();
                  setIsLogin(!isLogin);
                  setError(null);
                }}
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </a>
            </p>
          </div>
        </form>
      </Card>
    </div>
  );
}
