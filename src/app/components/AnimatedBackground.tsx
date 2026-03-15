import { motion } from 'motion/react';
import { ReactNode } from 'react';

interface AnimatedBackgroundProps {
  children: ReactNode;
  imageUrl?: string;
  gradient?: string;
  className?: string;
  overlay?: boolean;
  particles?: boolean;
}

export function AnimatedBackground({ 
  children, 
  imageUrl, 
  gradient = 'from-pink-50 via-white to-red-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900',
  className = '',
  overlay = true,
  particles = false
}: AnimatedBackgroundProps) {
  return (
    <div className={`min-h-screen relative overflow-hidden ${className}`}>
      {/* Background Image with Parallax */}
      {imageUrl && (
        <motion.div
          className="absolute inset-0 z-0"
          initial={{ scale: 1.1 }}
          animate={{ 
            scale: [1.1, 1.15, 1.1],
            y: [0, -20, 0]
          }}
          transition={{ 
            duration: 20, 
            repeat: Infinity,
            ease: "easeInOut",
            type: "tween"
          }}
        >
          <div 
            className="w-full h-full bg-cover bg-center"
            style={{ 
              backgroundImage: `url(${imageUrl})`,
              filter: 'blur(1px)'
            }}
          />
        </motion.div>
      )}

      {/* Gradient Overlay */}
      {overlay && (
        <div className={`absolute inset-0 z-0 bg-gradient-to-br ${gradient} ${imageUrl ? 'opacity-90' : 'opacity-100'}`} />
      )}

      {/* Animated Particles/Grid */}
      {particles && (
        <>
          <motion.div
            className="absolute inset-0 z-0 opacity-20 dark:opacity-10"
            style={{
              backgroundImage: 'radial-gradient(circle, rgba(255, 59, 48, 0.3) 1px, transparent 1px)',
              backgroundSize: '50px 50px'
            }}
            animate={{
              backgroundPosition: ['0px 0px', '50px 50px']
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: 'linear'
            }}
          />
          
          {/* Floating orbs */}
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-gradient-to-br from-pink-500/20 to-red-500/20 blur-3xl"
              style={{
                width: `${200 + i * 50}px`,
                height: `${200 + i * 50}px`,
                left: `${i * 20}%`,
                top: `${i * 15}%`,
              }}
              animate={{
                x: [0, 100, 0],
                y: [0, -100, 0],
                scale: [1, 1.2, 1],
              }}
              transition={{
                duration: 10 + i * 2,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.5,
                type: 'tween'
              }}
            />
          ))}
        </>
      )}

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}