import { AlertCircle, X } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'motion/react';

interface FallDetectionAlertProps {
  isVisible: boolean;
  countdown: number | null;
  onCancel: () => void;
}

export function FallDetectionAlert({ isVisible, countdown, onCancel }: FallDetectionAlertProps) {
  if (!isVisible) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className="fixed top-4 left-1/2 transform -translate-x-1/2 z-[100] w-full max-w-md px-4"
        >
          <Card className="bg-red-500 border-red-600 shadow-2xl">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <motion.div
                    animate={{
                      scale: [1, 1.2, 1],
                      rotate: [0, 5, -5, 0],
                    }}
                    transition={{
                      duration: 0.5,
                      repeat: Infinity,
                      repeatType: 'reverse',
                      type: 'tween',
                      ease: 'easeInOut'
                    }}
                  >
                    <AlertCircle className="w-8 h-8 text-white" />
                  </motion.div>
                </div>
                
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">
                    Fall Detected!
                  </h3>
                  <p className="text-white/90 text-sm mb-4">
                    Emergency SOS will be triggered automatically in:
                  </p>
                  
                  <div className="flex items-center justify-center mb-4">
                    <motion.div
                      key={countdown}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="w-20 h-20 rounded-full bg-white flex items-center justify-center"
                    >
                      <span className="text-4xl font-bold text-red-500">
                        {countdown}
                      </span>
                    </motion.div>
                  </div>
                  
                  <Button
                    onClick={onCancel}
                    className="w-full bg-white text-red-600 hover:bg-gray-100 font-semibold"
                    size="lg"
                  >
                    I'm Okay - Cancel Alert
                  </Button>
                </div>
                
                <button
                  onClick={onCancel}
                  className="flex-shrink-0 text-white hover:text-gray-200 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}