import React, { useEffect, useRef } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: true,
  theme: 'dark',
  themeVariables: {
    primaryColor: '#10b981',
    lineColor: '#ffffff40',
    textColor: '#ffffff',
    mainBkg: '#00000030',
    edgeLabelBackground: '#000000'
  }
});

interface MermaidProps {
  chart: string;
  id: string;
}

const Mermaid: React.FC<MermaidProps> = ({ chart, id }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current && chart) {
      mermaid.render(`mermaid-${id}`, chart).then((result) => {
        if (ref.current) {
          ref.current.innerHTML = result.svg;
        }
      });
    }
  }, [chart, id]);

  return (
    <div 
      ref={ref} 
      className="mermaid-container flex justify-center bg-black/20 rounded-2xl p-6 border border-white/5 overflow-x-auto"
    />
  );
};

export default Mermaid;
