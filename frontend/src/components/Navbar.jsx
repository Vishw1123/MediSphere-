import { useNavigate } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const role = localStorage.getItem('role');
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/');
  };

  if (!token) return null; // Hide navbar when not logged in

  return (
    <nav style={styles.nav}>
      <div style={styles.left}>
        <strong>🏥 Physio-Connect</strong>
      </div>

      <div style={styles.center}>
        <span>Logged in as: <b>{role}</b></span>
      </div>

      <div style={styles.right}>
        <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    padding: '10px 20px',
    backgroundColor: '#1f2937',
    color: 'white',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  left: { fontSize: '18px' },
  center: { fontSize: '14px' },
  right: {},
  logoutBtn: {
    padding: '6px 12px',
    background: '#ef4444',
    border: 'none',
    color: 'white',
    cursor: 'pointer',
    borderRadius: '4px'
  }
};

export default Navbar;
