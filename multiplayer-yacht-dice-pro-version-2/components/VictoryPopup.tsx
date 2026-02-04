import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

interface Winner {
  name: string;
  score: number;
  color: string;
}

interface VictoryPopupProps {
  winner: Winner;
  allPlayers: { name: string; score: number }[];
  isOpen: boolean;
  onClose: () => void;
}

const VictoryPopup: React.FC<VictoryPopupProps> = ({ winner, allPlayers, isOpen, onClose }) => {
  // DiceBear 아바타 URL 생성 (Adventurer 스타일)
  const getAvatarUrl = (name: string, size: number = 150) => {
    return `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(name)}&size=${size}&backgroundColor=transparent`;
  };

  // 팝업 열릴 때 컨페티 효과 발생
  useEffect(() => {
    if (isOpen) {
      // 첫 번째 컨페티 - 중앙에서 폭발
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { x: 0.5, y: 0.5 },
        colors: ['#FFD700', '#FFA500', '#FF6347', '#9370DB', '#00CED1'],
      });

      // 두 번째 컨페티 - 왼쪽에서 발사
      setTimeout(() => {
        confetti({
          particleCount: 80,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.6 },
          colors: ['#FFD700', '#FFA500', '#FF6347'],
        });
      }, 200);

      // 세 번째 컨페티 - 오른쪽에서 발사
      setTimeout(() => {
        confetti({
          particleCount: 80,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.6 },
          colors: ['#9370DB', '#00CED1', '#32CD32'],
        });
      }, 400);
    }
  }, [isOpen]);

  // 순위별 정렬
  const sortedPlayers = [...allPlayers].sort((a, b) => b.score - a.score);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(8px)' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="relative max-w-md w-full"
          >
            {/* 외부 그라디언트 테두리 */}
            <div 
              className="absolute inset-0 rounded-[2.5rem] p-1"
              style={{
                background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 25%, #FF6347 50%, #9370DB 75%, #00CED1 100%)',
              }}
            />
            
            {/* 메인 카드 */}
            <div 
              className="relative rounded-[2.5rem] p-8 text-center overflow-hidden"
              style={{
                background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)',
                margin: '4px',
              }}
            >
              {/* 배경 장식 */}
              <div 
                className="absolute inset-0 opacity-20"
                style={{
                  background: 'radial-gradient(circle at 50% 0%, #FFD700 0%, transparent 50%)',
                }}
              />

              {/* 트로피 아이콘 */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className="text-6xl mb-4"
              >
                🏆
              </motion.div>

              {/* 승자 아바타 */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
                className="relative inline-block mb-4"
              >
                <div 
                  className="w-32 h-32 rounded-full p-1 mx-auto"
                  style={{
                    background: 'linear-gradient(135deg, #FFD700, #FFA500)',
                  }}
                >
                  <img
                    src={getAvatarUrl(winner.name)}
                    alt={`${winner.name}의 아바타`}
                    className="w-full h-full rounded-full object-cover"
                    style={{ backgroundColor: '#2d2d44' }}
                  />
                </div>
                {/* 빛나는 효과 */}
                <motion.div
                  animate={{ 
                    boxShadow: [
                      '0 0 20px rgba(255, 215, 0, 0.5)',
                      '0 0 40px rgba(255, 215, 0, 0.8)',
                      '0 0 20px rgba(255, 215, 0, 0.5)',
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 rounded-full"
                />
              </motion.div>

              {/* 축하 메시지 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <h2 
                  className="text-3xl font-black mb-2"
                  style={{
                    background: 'linear-gradient(90deg, #FFD700, #FFA500)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  🎉 축하합니다! 🎉
                </h2>
                <p className="text-xl text-white mb-1">
                  <span 
                    className="font-bold"
                    style={{ color: '#FFD700' }}
                  >
                    {winner.name}
                  </span>
                  님이 승리했습니다!
                </p>
                <p className="text-lg mb-6" style={{ color: '#4ade80' }}>
                  최종 점수: <span className="font-bold text-2xl">{winner.score}점</span>
                </p>
              </motion.div>

              {/* 전체 순위 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mb-6"
              >
                <h3 className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#94a3b8' }}>
                  최종 순위
                </h3>
                <div className="space-y-2">
                  {sortedPlayers.map((player, index) => (
                    <motion.div
                      key={player.name}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                      className="flex items-center justify-between px-4 py-2 rounded-xl"
                      style={{
                        backgroundColor: index === 0 ? 'rgba(255, 215, 0, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                        border: index === 0 ? '1px solid rgba(255, 215, 0, 0.3)' : '1px solid rgba(255, 255, 255, 0.1)',
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-lg">
                          {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}위`}
                        </span>
                        <img
                          src={getAvatarUrl(player.name, 40)}
                          alt={player.name}
                          className="w-8 h-8 rounded-full"
                          style={{ backgroundColor: '#2d2d44' }}
                        />
                        <span className="font-bold text-white">{player.name}</span>
                      </div>
                      <span 
                        className="font-bold"
                        style={{ color: index === 0 ? '#FFD700' : '#94a3b8' }}
                      >
                        {player.score}점
                      </span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* 닫기 버튼 */}
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
                className="w-full py-4 font-bold text-lg rounded-2xl text-white transition-all"
                style={{
                  background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                  boxShadow: '0 10px 30px rgba(99, 102, 241, 0.3)',
                }}
              >
                확인
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default VictoryPopup;
