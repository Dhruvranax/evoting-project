// About.js
import React from 'react';
import './About.css';
 


const About = () => {
    return (
        <div className="about-page">
            {/* હેડર સેક્શન (Header Section) */}
            <header className="header">
                <div className="container">
                    <nav className="navbar">
                        <div className="logo">
                            <i className="fas fa-vote-yea"></i>
                            ઇ-વોટિંગ
                        </div>
                        <ul className="nav-links">
                            <li><a href="/">Home</a></li>
                            <li><a href="/about" className="active">About us</a></li>
                            <li><a href="/services">Service</a></li>
                            <li><a href="/contact">Contact us</a></li>
                             
                        </ul>
                    </nav>
                </div>
            </header>

            {/* હીરો સેક્શન (Hero Section) */}
            <section className="hero">
                <div className="container">
                    <h1>About us</h1>
                    <p>E-voting is our attempt to digitally improve the process of democracy. We provide a clean, transparent and secure voting system.</p>
                </div>
            </section>

            {/* અમારા વિશે સેક્શન (About Us Section) */}
            <AboutSection />

            {/* લક્ષણો સેક્શન (Features Section) */}
            <FeaturesSection />

            {/* ટીમ સેક્શન (Team Section) */}
            <TeamSection />

            {/* ફૂટર સેક્શન (Footer Section) */}
            <Footer />
        </div>
    );
};

// અમારા વિશે સેક્શન કમ્પોનન્ટ (About Us Section Component)
const AboutSection = () => {
    return (
        <section className="about-section">
            <div className="container">
                <h2 className="section-title">Our story</h2>
                <div className="about-content">
                    <div className="about-text">
                        <h3>Start of e-voting</h3>
                        <p>E-Voting was founded in 2015, when we realized the need for digital technology in the democratic process. Our goal is to make the voting process more accessible, efficient, and transparent.</p>
                        <p>Today, we are working with more than 50 organizations and institutions across the country, including educational institutions, non-profit organizations, and corporate entities.</p>
                        <p>Our team includes experts in data security, software development, and the electoral process, ensuring that our system meets the highest security standards.</p>
                    </div>
                    <div className="about-image">
                        <img
                            src="https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
                            alt="E-voting team"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

// લક્ષણો સેક્શન કમ્પોનન્ટ (Features Section Component)
const FeaturesSection = () => {
    const features = [
        {
            icon: "fas fa-shield-alt",
            title: "High security",
            description: "Leading security methods with encryption and multi-factor authentication."
        },
        {
            icon: "fas fa-user-friends",
            title: "User-friendly",
            description: "Simple and intuitive interface that is easy to use for users of every age group."
        },
        {
            icon: "fas fa-chart-bar",
            title: "Real-time reporting",
            description: "Real-time monitoring and detailed analysis of voting results."
        }
    ];

    return (
        <section className="features-section">
            <div className="container">
                <h2 className="section-title">અમારી ખાસિયતો</h2>
                <div className="features-grid">
                    {features.map((feature, index) => (
                        <FeatureCard key={index} feature={feature} />
                    ))}
                </div>
            </div>
        </section>
    );
};

// લક્ષણ કાર્ડ કમ્પોનન્ટ (Feature Card Component)
const FeatureCard = ({ feature }) => {
    return (
        <div className="feature-card">
            <div className="feature-icon">
                <i className={feature.icon}></i>
            </div>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
        </div>
    );
};

// ટીમ સેક્શન કમ્પોનન્ટ (Team Section Component)
const TeamSection = () => {
    const teamMembers = [
        {
            photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=634&q=80",
            name: "Rajesh Patel",
            position: "CEO and Co-Founder"
        },
        {
            photo: "https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-1.2.1&auto=format&fit=crop&w=634&q=80",
            name: "Priya Shah",
            position: "Chief Technical Officer"
        },
        {
            photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?ixlib=rb-1.2.1&auto=format&fit=crop&w=634&q=80",
            name: "Amit Joshi",
            position: "Security expert"
        },
        {
            photo: "https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-1.2.1&auto=format&fit=crop&w=634&q=80",
            name: "Nidhi Mehta",
            position: "User Experience Designer"
        }
    ];

    return (
        <section className="team-section">
            <div className="container">
                <h2 className="section-title">Our Team</h2>
                <div className="team-grid">
                    {teamMembers.map((member, index) => (
                        <TeamMember key={index} member={member} />
                    ))}
                </div>
            </div>
        </section>
    );
};

// ટીમ મેમ્બર કમ્પોનન્ટ (Team Member Component)
const TeamMember = ({ member }) => {
    return (
        <div className="team-member">
            <div className="member-photo">
                <img src={member.photo} alt={member.name} />
            </div>
            <h3>{member.name}</h3>
            <p>{member.position}</p>
        </div>
    );
};

// ફૂટર કમ્પોનન્ટ (Footer Component)
const Footer = () => {
    const quickLinks = [
        { text: "Home", url: "/" },
        { text: "About Us", url: "/about" },
        { text: "Works", url: "/services" },
        { text: "Contact us ", url: "/contact" }
    ];

    const services = [
        { text: "Online Voting", url: "#" },
        { text: "Poll analysis", url: "#" },
        { text: "Security Advice", url: "#" },
        { text: "Customer Solution", url: "#" }
    ];

    const socialLinks = [
        { icon: "fab fa-facebook-f", url: " " },
        { icon: "fab fa-twitter", url: "#" },
        { icon: "fab fa-instagram", url: "#" },
        { icon: "fab fa-linkedin-in", url: "#" }
    ];

    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-content">
                    <div className="footer-column">
                        <h3>E-voting</h3>
                        <p>Our effort to take democracy into the digital age. We provide a clean, transparent and secure voting system.</p>
                        <div className="social-links">
                            {socialLinks.map((social, index) => (
                                <a key={index} href={social.url}>
                                    <i className={social.icon}></i>
                                </a>
                            ))}
                        </div>
                    </div>
                    <div className="footer-column">
                        <h3>Links</h3>
                        {quickLinks.map((link, index) => (
                            <a key={index} href={link.url}>{link.text}</a>
                        ))}
                    </div>
                    <div className="footer-column">
                        <h3>Our Works</h3>
                        {services.map((service, index) => (
                            <a key={index} href={service.url}>{service.text}</a>
                        ))}
                    </div>
                    <div className="footer-column">
                        <h3>Contact us</h3>
                        <p><i className="fas fa-map-marker-alt"></i>Surat, Gujarat</p>
                        <p><i className="fas fa-phone"></i> +91 98765 43210</p>
                        <p><i className="fas fa-envelope"></i> info@evoting.com</p>
                    </div>
                </div>
                <div className="copyright">
                    <p>&copy; 2025 All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
};

export default About;