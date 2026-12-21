import { Link } from 'react-router-dom';
import './NotFoundPage.scss';

const NotFoundPage = () => {
  return (
    <section className="not-found-page">
      <h2>404</h2>
      <p>Oops! The page you are looking for does not exist.</p>
      <Link to="/characters?page=1">Back to home</Link>
    </section>
  );
};

export default NotFoundPage;
