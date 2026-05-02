'use client';

import { AnimatePresence, motion } from "framer-motion";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { Globe, Loader2, Shuffle, Sparkles, Video } from "lucide-react";
import{io} from "socket.io-client";
import { useEffect, useState } from "react";
import VideoRoom from "./components/VideoRoom";
const socket=io(process.env.NEXT_PUBLIC_SOCKET_URL,{
  transports:["websocket"]
});

export default function Home() {
  const[status,setStatus]=useState("idle");
  const [roomId,setRoomId]=useState("");
 const startChart=()=>{
  socket.emit("start");
  setStatus("waiting");
 }

 const handleNext = () => {
  socket.emit("next");
  window.location.reload();
 }

 useEffect(()=>{
  socket.on("matched",({roomId})=>{
    setRoomId(roomId);
    setStatus("chatting");
  })
  socket.on("waiting",()=>{
    setStatus("waiting");
  })
  socket.on("partner-disconnected",()=>{
    window.location.reload();
  })
  return ()=>{
    socket.off();
    
  }
},[]);
  
  return (
    <>
      <Navbar show={status!=="chatting"} />

      <main className="relative min-h-screen pt-20 w-full bg-linear-to-br from-black via-zinc-900 to-black text-white overflow-hidden">
        
        {/* Background */}
        <div className="absolute top-32 left-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
        <AnimatePresence>
       {status==="idle" && <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 flex flex-col items-center justify-center px-6 text-center"
        >
          <div className="mb-6 flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur border border-white/10">
            <Sparkles />
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-3">
            Talky
          </h1>

          <p className="text-zinc-400 max-w-md mb-8 text-sm sm:text-base">
            Anonymous video conversation with strangers worldwide.
            No sign-up, no identity — just pure connection.
          </p>

          <motion.button
            whileHover={{ scale: 1.09 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-linear-to-r from-white to-zinc-200 text-black font-semibold text-lg shadow-xl"
           onClick={startChart}
           >
            <Video size={22} /> Start Anonymous Chat
          </motion.button>
        </motion.div>}
        {status==="waiting" && <motion.div
        initial={{opacity:0}}
        animate={{opacity:1}}
        exit={{opacity:0}}
        className="relative z-10 flex flex-col items-center min-h-screen gap-6">
          <motion.div
          animate={{rotate:360}}
          transition={{duration:1,repeat:Infinity,ease:"linear"}}
          >

            <Loader2 size={56}/>   

          </motion.div>

          <motion.p
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-lg sm:text-xl text-zinc-400"
          >
            Matching you with a stranger...
          </motion.p>
          </motion.div>}

          {status==="chatting" && roomId && (

            <motion.div
            initial={{opacity:0}}
            animate={{opacity:1}}
            exit={{opacity:0}}
           transition={{duration:0.7}}
              className="fixed inset-0 flex flex-col bg-black z-20"
            >
              <div className="flex items-center justify-between px-4  bg-black/60 py-4 sm:px-6 backdrop-blur border-b border-white/10">

                <div>
                  <Globe size={16}/>
                  Talky | Connected
                </div>
                <motion.button
                whileHover={{scale:1.05}}
                whileTap={{scale:0.95}}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500 text-white font-medium" 
                onClick={handleNext}
                >
                  <Shuffle size={16}/>
                  Next
                </motion.button>
              </div>
              <div className="flex-1 relative flex items-center justify-center p-3 sm:p-6">
                <div className="w-full h-full max-w-7xl max-h-[calc(100vh-6rem)]">
                  <VideoRoom roomId={roomId} />
                </div>
              </div>
              
            </motion.div>

          )}
        </AnimatePresence>

      </main>

      <Footer />
    </>
  );
}


