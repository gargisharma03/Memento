
import { Link } from 'react-router-dom';
import './Home.css';

export default function Home() {
  return (
    <main className="home-page">

      <div className="home-cloud cloud-a" />
      <div className="home-cloud cloud-b" />

      {/* Navigation */}
      <nav className="home-nav">
        <Link to="/" className="home-logo">
          <span className="logo-cloud">☁</span>
          Memento<span>.</span>
        </Link>

        <div className="home-nav-links">
          <a href="#modules">Explore</a>
          <a href="#about">About</a>
        </div>

        <span className="nav-label">SMART ASSISTANCE PLATFORM</span>
      </nav>

      {/* Hero */}
      <section className="home-hero">
        <div className="home-hero-content">

          <div className="home-pill">
            <span className="home-status-dot" />
            YOUR WORLD, MADE EASIER
          </div>

          <h1>
            Never lose sight
            <br />
            of what <span>matters.</span>
          </h1>

          <p>
            Welcome to Memento — your intelligent everyday
            companion. Discover familiar objects, navigate
            your surroundings and experience a smarter way
            to stay connected with the things around you.
          </p>

          <div className="home-hero-actions">
            <a href="#modules" className="home-primary-btn">
              Explore Memento <span>→</span>
            </a>
          </div>

          <div className="home-trust">
            <span>✦</span>
            Designed to make everyday life simpler.
          </div>

        </div>

        {/* Illustration */}
        <div className="home-illustration">
          <div className="home-illustration-glow" />

          <div className="home-main-card">
            <div className="illustration-top">
              <div>
                <span>WELCOME TO</span>
                <h3>Memento</h3>
              </div>
              <div className="illustration-cloud-icon">☁</div>
            </div>

            <div className="illustration-scene">
              <div className="scene-cloud">☁</div>
              <div className="scene-circle">
                <span>🔑</span>
              </div>
              <div className="scene-sun" />
              <div className="scene-ground" />
            </div>

            <div className="illustration-bottom">
              <div>
                <span>YOUR PERSONAL ASSISTANT</span>
                <strong>Discover. Remember. Find.</strong>
              </div>
              <div className="illustration-check">✓</div>
            </div>
          </div>

          <div className="home-floating floating-one">
            <span>◎</span> Object recognition
          </div>

          <div className="home-floating floating-two">
            <span>♫</span> Voice assistance
          </div>
        </div>
      </section>

      {/* Modules */}
      <section className="home-modules" id="modules">

        <div className="modules-heading">
          <span>EXPLORE YOUR EXPERIENCE</span>
          <h2>Where would you like to begin?</h2>
          <p>
            Choose a module to discover the tools and guidance
            available inside Memento.
          </p>
        </div>

        <div className="module-grid">

          {/* Object Guide */}
          <Link
            to="/object-guide"
            className="module-card object-module"
            aria-label="Open Object Guide"
          >
            <div className="module-card-top">
              <div className="module-icon object-icon">⌕</div>
              <span className="module-index">MODULE 01</span>
            </div>

            <div className="module-art object-art">
              <div className="art-cloud">☁</div>
              <div className="art-target">
                <span>🔍</span>
              </div>
              <div className="art-scan" />
            </div>

            <div className="module-content">
              <span className="module-category">SMART OBJECT DISCOVERY</span>
              <h3>Object Guide</h3>
              <p>
                Register everyday objects, recognize familiar
                items through your camera and receive helpful
                voice directions.
              </p>

              <div className="module-link">
                Explore Object Guide <span>→</span>
              </div>
            </div>
          </Link>

          {/* Application Guide */}
          <Link
            to="/application-guide"
            className="module-card application-module"
            aria-label="Open Application Guide"
          >
            <div className="module-card-top">
              <div className="module-icon application-icon">▤</div>
              <span className="module-index">MODULE 02</span>
            </div>

            <div className="module-art application-art">
              <div className="app-art-cloud">☁</div>
              <div className="app-window">
                <div className="app-window-top">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="app-window-content">
                  <div className="app-line long" />
                  <div className="app-line short" />
                  <div className="app-window-box">
                    <span>✓</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="module-content">
              <span className="module-category">LEARN & GET STARTED</span>
              <h3>Application Guide</h3>
              <p>
                Understand the application, learn how to use
                its features and follow simple instructions
                to get the most out of Memento.
              </p>

              <div className="module-link">
                Explore Application Guide <span>→</span>
              </div>
            </div>
          </Link>

        </div>
      </section>

      {/* About */}
      <section className="home-about" id="about">
        <div className="about-symbol">✦</div>
        <div>
          <span>THE IDEA BEHIND MEMENTO</span>
          <h2>Technology that helps you feel more confident.</h2>
          <p>
            Memento brings object recognition and helpful
            guidance together in one accessible experience.
            Explore at your own pace and make everyday
            interactions a little easier.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <Link to="/" className="home-logo">
          <span className="logo-cloud">☁</span>
          Memento<span>.</span>
        </Link>

        <p>Discover more. Remember better. Live easier.</p>

        <span>© {new Date().getFullYear()} Memento</span>
      </footer>

    </main>
  );
}
