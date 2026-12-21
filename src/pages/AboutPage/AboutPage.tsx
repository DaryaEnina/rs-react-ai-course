import './AboutPage.scss';

const AboutPage = () => {
  return (
    <section className="about-page">
      <h2>About</h2>

      <div className="about-page__author">
        <h3>Darya Yenina</h3>
        <p>Frontend Developer</p>
        <a href="https://github.com/DaryaEnina" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
      </div>

      <div className="about-page__course">
        <h3>RS School React Course</h3>
        <a href="https://rs.school/courses/reactjs" target="_blank" rel="noopener noreferrer">
          Visit course page
        </a>
      </div>
    </section>
  );
};

export default AboutPage;
