const fs = require('fs');
const path = require('path');

// 1. Update AppContext.jsx
const appContextPath = path.resolve(__dirname, '..', 'wegrow-connectx-frontend', 'src', 'context', 'AppContext.jsx');
let appContent = fs.readFileSync(appContextPath, 'utf8');

// Add pendingCandidatesRef
if (!appContent.includes('pendingCandidatesRef')) {
  appContent = appContent.replace(
    'const activeCallRef = useRef(null);',
    'const activeCallRef = useRef(null);\n  const pendingCandidatesRef = useRef([]);'
  );
}

// In setupPeerConnection, reset pendingCandidates and add STUN servers
const oldSetupPeer = `  // WebRTC PeerConnection Setup
  const setupPeerConnection = (callId, targetUserId, initialLocalStream) => {
    if (peerConnectionRef.current) {
      try {
        peerConnectionRef.current.close();
      } catch (e) {}
      peerConnectionRef.current = null;
    }

    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
        { urls: 'stun:stun3.l.google.com:19302' },
        { urls: 'stun:stun4.l.google.com:19302' },
        { urls: 'stun:stun.services.mozilla.com' }
      ]
    });`;

const newSetupPeer = `  // WebRTC PeerConnection Setup
  const setupPeerConnection = (callId, targetUserId, initialLocalStream) => {
    if (peerConnectionRef.current) {
      try {
        peerConnectionRef.current.close();
      } catch (e) {}
      peerConnectionRef.current = null;
    }
    pendingCandidatesRef.current = [];

    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        { urls: 'stun:stun2.l.google.com:19302' },
        { urls: 'stun:stun3.l.google.com:19302' },
        { urls: 'stun:stun4.l.google.com:19302' },
        { urls: 'stun:global.stun.twilio.com:3478' },
        { urls: 'stun:stun.services.mozilla.com' }
      ]
    });`;

if (appContent.includes(oldSetupPeer)) {
  appContent = appContent.replace(oldSetupPeer, newSetupPeer);
  console.log('[OK] setupPeerConnection updated in AppContext.jsx');
} else {
  console.log('[WARN] oldSetupPeer not found in AppContext.jsx');
}

// In cleanupMediaAndPeer, clear candidates
const oldCleanup = `    setLocalStream(null);
    setRemoteStream(null);
  };`;

const newCleanup = `    if (pendingCandidatesRef.current) {
      pendingCandidatesRef.current = [];
    }
    setLocalStream(null);
    setRemoteStream(null);
  };`;

if (appContent.includes(oldCleanup)) {
  appContent = appContent.replace(oldCleanup, newCleanup);
  console.log('[OK] cleanupMediaAndPeer updated in AppContext.jsx');
}

// In handleCallSignal, buffer and drain candidates
const oldSignalHandler = `    const handleCallSignal = async ({ callId, from, signal }) => {
      let pc = peerConnectionRef.current;
      if (!pc) {
        pc = setupPeerConnection(callId, from, localStreamRef.current);
      }

      try {
        if (signal.type === 'offer') {
          await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socketService.sendCallSignal({
            callId,
            to: from,
            signal: { type: 'answer', sdp: pc.localDescription }
          });
        } else if (signal.type === 'answer') {
          await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
        } else if (signal.type === 'candidate' && signal.candidate) {
          await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
        }
      } catch (err) {
        console.warn('[WebRTC] Signal handling error:', err.message);
      }
    };`;

const newSignalHandler = `    const handleCallSignal = async ({ callId, from, signal }) => {
      let pc = peerConnectionRef.current;
      if (!pc) {
        pc = setupPeerConnection(callId, from, localStreamRef.current);
      }

      try {
        if (signal.type === 'offer') {
          await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
          // Drain buffered candidates
          if (pendingCandidatesRef.current.length > 0) {
            for (const cand of pendingCandidatesRef.current) {
              try {
                await pc.addIceCandidate(new RTCIceCandidate(cand));
              } catch (e) {}
            }
            pendingCandidatesRef.current = [];
          }
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socketService.sendCallSignal({
            callId,
            to: from,
            signal: { type: 'answer', sdp: pc.localDescription }
          });
        } else if (signal.type === 'answer') {
          await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
          // Drain buffered candidates
          if (pendingCandidatesRef.current.length > 0) {
            for (const cand of pendingCandidatesRef.current) {
              try {
                await pc.addIceCandidate(new RTCIceCandidate(cand));
              } catch (e) {}
            }
            pendingCandidatesRef.current = [];
          }
        } else if (signal.type === 'candidate' && signal.candidate) {
          if (pc.remoteDescription && pc.remoteDescription.type) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
            } catch (e) {
              console.warn('[WebRTC] Add ICE candidate failed:', e.message);
            }
          } else {
            pendingCandidatesRef.current.push(signal.candidate);
          }
        }
      } catch (err) {
        console.warn('[WebRTC] Signal handling error:', err.message);
      }
    };`;

if (appContent.includes(oldSignalHandler)) {
  appContent = appContent.replace(oldSignalHandler, newSignalHandler);
  console.log('[OK] handleCallSignal updated in AppContext.jsx');
} else {
  console.log('[WARN] oldSignalHandler not found in AppContext.jsx');
}

fs.writeFileSync(appContextPath, appContent, 'utf8');

// 2. Update ActiveCallModal.jsx
const modalPath = path.resolve(__dirname, '..', 'wegrow-connectx-frontend', 'src', 'components', 'call', 'ActiveCallModal.jsx');
let modalContent = fs.readFileSync(modalPath, 'utf8');

// Update video useEffects
const oldModalEffects = `  // Attach local stream to local video element
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, activeCall?.isVideoOff]);

  // Attach remote stream to remote video element
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream, activeCall?.status]);`;

const newModalEffects = `  // Attach local stream to local video element
  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
      localVideoRef.current.play().catch(() => {});
    }
  }, [localStream, activeCall?.isVideoOff, activeCall?.status]);

  // Attach remote stream to remote video element
  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
      remoteVideoRef.current.play().catch(() => {});
    }
  }, [remoteStream, activeCall?.status]);`;

if (modalContent.includes(oldModalEffects)) {
  modalContent = modalContent.replace(oldModalEffects, newModalEffects);
  console.log('[OK] Video effects updated in ActiveCallModal.jsx');
}

// Update STATE 1: Calling / Ringing to show camera preview
const oldState1 = `          {/* STATE 1: Calling / Ringing */}
          {isCalling && (
            <div className="flex flex-col items-center justify-center text-center max-w-sm">
              {/* Concentric Pulsing Ripples */}
              <div className="relative my-8 flex items-center justify-center">
                <div className="absolute w-36 h-36 rounded-full border border-[#5B5FC7]/40 animate-ring-wave-1" />
                <div className="absolute w-36 h-36 rounded-full border border-[#5B5FC7]/30 animate-ring-wave-2" />
                <div className="absolute w-36 h-36 rounded-full border border-[#5B5FC7]/20 animate-ring-wave-3" />

                <div
                  className="w-28 h-28 rounded-full text-white font-black text-3xl flex items-center justify-center shadow-2xl relative z-10 border-4 border-[#24242A]"
                  style={{ backgroundColor: partner.color || '#5B5FC7' }}
                >
                  {partner.name ? partner.name.substring(0, 2).toUpperCase() : 'WX'}
                </div>
              </div>

              <h2 className="text-2xl font-black text-white tracking-tight">
                Calling {partner.name}...
              </h2>
              <p className="text-xs text-indigo-300 font-semibold mt-1">
                Ringing WeGrow ConnectX terminal...
              </p>
              <div className="mt-4 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 text-[11px] text-gray-400 border border-white/10">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                <span>Waiting for {partner.name} to answer</span>
              </div>
            </div>
          )}`;

const newState1 = `          {/* STATE 1: Calling / Ringing */}
          {isCalling && (
            <div className="flex flex-col items-center justify-center text-center max-w-md w-full animate-pop">
              {/* If Video Call: Live Self Camera Preview Box */}
              {activeCall.type === 'video' ? (
                <div className="relative w-72 sm:w-88 aspect-video rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] border-2 border-[#5B5FC7]/40 bg-black/80 mb-5">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className={\`w-full h-full object-cover transform -scale-x-100 \${
                      activeCall.isVideoOff ? 'hidden' : 'block'
                    }\`}
                  />

                  {activeCall.isVideoOff && (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#25252B] text-white p-3">
                      <div
                        className="w-14 h-14 rounded-full font-black text-lg flex items-center justify-center shadow-lg mb-2"
                        style={{ backgroundColor: user?.color || '#5B5FC7' }}
                      >
                        {user?.name ? user.name.substring(0, 2).toUpperCase() : 'ME'}
                      </div>
                      <span className="text-xs text-gray-400 font-semibold">Camera Off / Not Detected</span>
                    </div>
                  )}

                  {/* Camera Live Tag */}
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-xl bg-black/75 backdrop-blur-md text-[10px] font-bold text-white flex items-center gap-1.5 border border-white/10">
                    <span className={\`w-2 h-2 rounded-full \${activeCall.isVideoOff ? 'bg-red-400' : 'bg-emerald-400 animate-pulse'}\`} />
                    <span>{activeCall.isVideoOff ? 'Camera Off' : 'Your Live Camera Preview'}</span>
                  </div>
                </div>
              ) : (
                /* Audio Call Avatar with concentric waves */
                <div className="relative my-6 flex items-center justify-center">
                  <div className="absolute w-36 h-36 rounded-full border border-[#5B5FC7]/40 animate-ring-wave-1" />
                  <div className="absolute w-36 h-36 rounded-full border border-[#5B5FC7]/30 animate-ring-wave-2" />
                  <div className="absolute w-36 h-36 rounded-full border border-[#5B5FC7]/20 animate-ring-wave-3" />

                  <div
                    className="w-24 h-24 rounded-full text-white font-black text-2xl flex items-center justify-center shadow-2xl relative z-10 border-4 border-[#24242A]"
                    style={{ backgroundColor: partner.color || '#5B5FC7' }}
                  >
                    {partner.name ? partner.name.substring(0, 2).toUpperCase() : 'WX'}
                  </div>
                </div>
              )}

              {/* Calling Recipient Status Pill */}
              <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2.5 rounded-2xl mb-3 shadow-lg">
                <div
                  className="w-9 h-9 rounded-xl text-white font-extrabold text-sm flex items-center justify-center shadow-md"
                  style={{ backgroundColor: partner.color || '#5B5FC7' }}
                >
                  {partner.name ? partner.name.substring(0, 2).toUpperCase() : 'WX'}
                </div>
                <div className="text-left">
                  <h2 className="text-sm font-extrabold text-white leading-tight">
                    Calling {partner.name}...
                  </h2>
                  <p className="text-[11px] text-indigo-300 font-medium">
                    Ringing WeGrow ConnectX terminal...
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 text-[11px] text-gray-400 border border-white/5">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                <span>Waiting for {partner.name} to answer</span>
              </div>
            </div>
          )}`;

if (modalContent.includes(oldState1)) {
  modalContent = modalContent.replace(oldState1, newState1);
  console.log('[OK] STATE 1 updated in ActiveCallModal.jsx');
} else {
  console.log('[WARN] oldState1 not found in ActiveCallModal.jsx');
}

fs.writeFileSync(modalPath, modalContent, 'utf8');
console.log('Finished updating files.');
