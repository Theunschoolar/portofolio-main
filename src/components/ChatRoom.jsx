import { useState, useEffect, useRef } from "react";
import { auth, loginWithGoogle, logout, db } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from "firebase/firestore";

export default function AzzelChatRoom() {
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const bottomRef = useRef(null);

  // 🔑 ROOM ID (GANTI INI = ROOM BARU)
  const roomId = "azzel-room-1";

  // Cek login
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return unsub;
  }, []);

  // 🔥 Ambil pesan REALTIME dari ROOM INI SAJA
  useEffect(() => {
    const q = query(
      collection(db, "rooms", roomId, "messages"),
      orderBy("createdAt")
    );

    const unsub = onSnapshot(q, (snapshot) => {
      setMessages(
        snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
      );
    });

    return unsub;
  }, [roomId]);

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Kirim pesan ke ROOM INI
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !user) return;

    await addDoc(
      collection(db, "rooms", roomId, "messages"),
      {
        text: message,
        uid: user.uid,
        displayName: user.displayName,
        photoURL: user.photoURL,
        createdAt: serverTimestamp()
      }
    );

    setMessage("");
  };

  return (
    <div className="max-w-xl mx-auto mt-6 bg-zinc-900 border border-zinc-700 rounded-xl shadow-lg p-5">
      <h2 className="text-xl font-bold text-center text-white mb-4">
        💬 Room Chat ELL Naninu
      </h2>

      {/* Header user */}
      {user && (
        <div className="flex justify-between items-center mb-3 border-b border-zinc-700 pb-3">
          <div className="flex items-center gap-3">
            <img src={user.photoURL} className="w-9 h-9 rounded-full" />
            <span className="text-white font-medium">
              {user.displayName}
            </span>
          </div>
          <button
            onClick={logout}
            className="bg-red-600 px-3 py-1 rounded-full text-white text-sm hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      )}

      {/* Chat area */}
      <div className="h-72 overflow-y-auto bg-zinc-800 rounded-lg p-3 space-y-3">
        {messages.map(msg => {
          const isMe = msg.uid === user?.uid;
          return (
            <div
              key={msg.id}
              className={`flex ${isMe ? "justify-end" : "justify-start"} gap-2`}
            >
              {!isMe && (
                <img
                  src={msg.photoURL}
                  className="w-7 h-7 rounded-full"
                />
              )}

              <div
                className={`px-3 py-2 rounded-lg max-w-[70%] text-sm ${
                  isMe
                    ? "bg-blue-600 text-white"
                    : "bg-zinc-700 text-white"
                }`}
              >
                <div className="text-xs opacity-70 mb-1">
                  {msg.displayName}
                </div>
                <div>{msg.text}</div>
              </div>

              {isMe && (
                <img
                  src={msg.photoURL}
                  className="w-7 h-7 rounded-full"
                />
              )}
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      {user ? (
        <form onSubmit={sendMessage} className="flex gap-2 mt-4">
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ketik pesan..."
            className="flex-1 p-2 rounded-lg bg-zinc-700 text-white border border-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="bg-green-600 px-4 rounded-lg text-white hover:bg-green-700"
          >
            Send
          </button>
        </form>
      ) : (
        <div className="flex flex-col items-center mt-6 gap-3">
          <button
            onClick={loginWithGoogle}
            className="flex items-center gap-3 bg-white text-gray-800 px-5 py-2 rounded-full shadow hover:bg-gray-200 transition"
          >
            <img
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
              className="w-5 h-5"
            />
            Login with Google
          </button>
          <p className="text-xs text-gray-400">
            Gak bakal di hack kok, tenang aja :)
          </p>
        </div>
      )}
    </div>
  );
}