import { useRef, useState, ReactNode, CSSProperties } from "react";

interface MagneticCardProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
  style?: CSSProperties;
}

/**
 * Wraps children with a 3D tilt effect on mouse move.
 * The card slightly follows the cursor — a premium interactive touch.
 */
const MagneticCard = ({ children, className = "", intensity = 10, style: externalStyle }: MagneticCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [internalStyle, setInternalStyle] = useState({
    transform: "perspective(600px) rotateX(0deg) rotateY(0deg)",
    transition: "transform 0.1s ease",
  });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -intensity;
    const rotateY = ((x - centerX) / centerX) * intensity;

    setInternalStyle({
      transform: `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`,
      transition: "transform 0.1s ease",
    });
  };

  const handleMouseLeave = () => {
    setInternalStyle({
      transform: "perspective(600px) rotateX(0deg) rotateY(0deg) scale(1)",
      transition: "transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
    });
  };

  return (
    <div
      ref={cardRef}
      className={className}
      style={{ ...externalStyle, ...internalStyle }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  );
};

export default MagneticCard;

