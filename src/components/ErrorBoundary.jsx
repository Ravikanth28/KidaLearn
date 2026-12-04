import React from 'react';
import { Illustration } from '../illustrations.jsx';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(err, info) { console.error('KidaLearn error:', err, info); }
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div style={{ minHeight:'60vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16, padding:24, textAlign:'center' }}>
        <Illustration type="tiger" size={120} />
        <h2 style={{ fontFamily:"'Baloo 2',sans-serif", fontSize:28, color:'#f18c83', margin:0 }}>Oops! Something went wobbly!</h2>
        <p style={{ color:'#777', fontSize:16, margin:0 }}>Don't worry, let's try again!</p>
        <button
          onClick={() => { this.setState({ hasError: false }); window.location.href = '/'; }}
          style={{ background:'#f18c83', color:'white', border:'none', borderRadius:16, padding:'12px 28px', fontSize:16, fontWeight:800, cursor:'pointer', fontFamily:'inherit' }}
        >
          Go Home 🏠
        </button>
      </div>
    );
  }
}
