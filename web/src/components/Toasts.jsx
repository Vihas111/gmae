import { AnimatePresence, motion } from 'motion/react';

export default function Toasts({ toasts }) {
  return (
    <div className="toasts" role="status" aria-live="assertive">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div key={t.id} className={`toast toast--${t.kind}`} layout
            initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }}>
            {t.msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
