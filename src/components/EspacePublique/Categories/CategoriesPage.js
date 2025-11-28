import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';

const ModernLandingPage = () => {
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({
    projects: 10,
    freelancers: 10,
    clients: 10,
  });
  const [loading, setLoading] = useState(true);
  const [latestProjects, setLatestProjects] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [categoriesRes, projectsRes] = await Promise.all([
          axios.get('http://localhost:8001/api/categories'),
          axios.get('http://localhost:8001/api/publications'),
        ]);

        // 👉 Catégories statiques ajoutées
        const staticCategories = [
          {
            _id: 'static1',
            nom_categorie: 'Traduction & Rédaction',
            description: 'Traduction, rédaction, correction et création de contenu.',
            icone: '📝',
            couleur: '#10b981',
          },
          {
            _id: 'static2',
            nom_categorie: 'Développement Web',
            description: 'Sites web, web apps, API, front-end, back-end…',
            icone: '💻',
            couleur: '#3b82f6',
          },
          {
            _id: 'static3',
            nom_categorie: 'Développement Mobile',
            description: 'Apps Android, iOS, Flutter, React Native…',
            icone: '📱',
            couleur: '#8b5cf6',
          },
        ];

        // Combine statiques + API
        setCategories([...staticCategories, ...categoriesRes.data]);
        setLatestProjects(projectsRes.data.slice(0, 3));

      } catch (error) {
        console.error('Erreur chargement données :', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const styles = {
    page: {
      padding: '20px',
      fontFamily: 'Arial, sans-serif',
      backgroundColor: '#f9fafb',
    },
    hero: {
      textAlign: 'center',
      padding: '60px 20px',
      background: 'linear-gradient(135deg, #4f46e5, #6d28d9)',
      color: 'white',
      borderRadius: '20px',
      marginBottom: '40px',
    },
    heroTitle: {
      fontSize: '40px',
      fontWeight: '700',
    },
    heroSubtitle: {
      fontSize: '18px',
      marginTop: '10px',
      opacity: '0.9',
    },
    ctaButton: {
      marginTop: '20px',
      padding: '12px 24px',
      backgroundColor: '#10b981',
      color: 'white',
      borderRadius: '8px',
      fontSize: '16px',
      textDecoration: 'none',
      display: 'inline-block',
    },
    sectionTitle: {
      fontSize: '30px',
      fontWeight: '700',
      marginBottom: '15px',
    },
    categoryContainer: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '20px',
      marginBottom: '50px',
    },
    categoryCard: {
      padding: '20px',
      borderRadius: '16px',
      color: 'white',
      cursor: 'pointer',
      transition: 'transform 0.2s',
    },
    projectCard: {
      backgroundColor: 'white',
      borderRadius: '16px',
      padding: '20px',
      marginBottom: '20px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    },
    projectTitle: { fontSize: '20px', fontWeight: '700' },
    projectDesc: { marginTop: '8px', color: '#555' },
    projectFooter: {
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: '15px',
      fontSize: '14px',
      color: '#444',
    },
  };

  if (loading) return <h2 style={{ textAlign: 'center' }}>Chargement...</h2>;

  return (
    <div style={styles.page}>
      
      {/* ---------------- HERO ---------------- */}
      <section style={styles.hero}>
        <h1 style={styles.heroTitle}>Trouvez des Freelancers Experts</h1>
        <p style={styles.heroSubtitle}>Publiez vos projets, recevez des offres, travaillez avec les meilleurs talents.</p>
        <Link to="/inscription" style={styles.ctaButton}>Publier un projet</Link>
      </section>

      {/* ---------------- CATEGORIES ---------------- */}
      <h2 style={styles.sectionTitle}>Catégories</h2>

      <div style={styles.categoryContainer}>
        {categories.map((cat) => (
          <motion.div
            key={cat._id}
            style={{ ...styles.categoryCard, backgroundColor: cat.couleur || '#4f46e5' }}
            whileHover={{ scale: 1.05 }}
          >
            <h3 style={{ fontSize: '22px' }}>
              {cat.icone} {cat.nom_categorie}
            </h3>
            <p style={{ marginTop: '10px', opacity: 0.9 }}>{cat.description}</p>
          </motion.div>
        ))}
      </div>

      {/* ---------------- DERNIERS PROJETS ---------------- */}
      <h2 style={styles.sectionTitle}>Derniers Projets Publiés</h2>

      {latestProjects.map((project) => (
        <div key={project._id} style={styles.projectCard}>
          <h3 style={styles.projectTitle}>{project.titre}</h3>
          <p style={styles.projectDesc}>{project.description}</p>
          <div style={styles.projectFooter}>
            <span>Budget : {project.budget} DT</span>
            <span>Durée : {project.duree} jours</span>
          </div>
        </div>
      ))}

    </div>
  );
};

export default ModernLandingPage;
