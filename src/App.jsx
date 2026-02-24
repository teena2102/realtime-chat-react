import React, {  useEffect } from 'react'
import { ZIM } from "zego-zim-web";
import { useState ,useRef} from 'react';
import bg from "./assets/bg.jpg";


const App = () => {
  const [zimInstance,setZimInstance] = useState(null);
  const [userInfo,setUserInfo] = useState(null);
  const [messageText,setMessageText] = useState("");
  const [messages,setMessages] = useState([]);
  const [selectedUser,setSelectedUser] = useState("Teena");
  const [isLoggedIn,setIsLoggedIn] = useState(false);
  const appID = 1084818792;
  const tokenA="04AAAAAGmelfIADALMSqGbzUWo9yLIggCwN5eZByiGv4Z3tIoLxFa6XZMTOTf+R2Q+LO64rBQEZDLII446hzkNwzCS+MT4RFpYjm5ZNVBf6lpW4ksuyWoP28WR+lWbGM3cPfQvhQC1RQM1Hx4bjwTn4txuFhEV6xYL5h9KU+T6v1onsrTyE9x78XPERZ1pYvVHgBUEjIGQpjSco9C/naX7+OtZtYwDejOLoXAqS7hZTM2SrhGuVecl+plsAk1Y5Jl0m515aHAHFrQB";
  const tokenB =
    "04AAAAAGmelicADDOzi1GFAWvNLGnQBgCx19+jupXeHCdg2kZklVNlo4Rbbn+8QnLtYRJ6HepGpVpA16Q1SWw9Ykv6cxxy1PRQpSOhcgYsj57tCt82u/KM6IU2vx2VOHejwZGqHvHGaufwbU8TM2EJbIzZexktoxCkbe5eJ6JyNaMlNYp/IakvwiKKOlvp1dTscuYZBAczA8wJZQMbgniqibDk0kRerWp5/DAmIthASkz9bNgh2398zuH0HJwti4x12nr/HZPqk04VAQ==";

    const messageEndRef = useRef(null);
  useEffect(() => {
    const instance = ZIM.create(appID);
    setZimInstance(instance);

    instance.on("error", function (zim, errorInfo) {
      console.log("error", errorInfo.code, errorInfo.message);
    });

    instance.on(
      "connectionStateChanged",
      function (zim, { state, event }) {
        console.log("connectionStateChanged", state, event);
        
      },
    );

    instance.on(
      "peerMessageReceived",
      function (zim, { messageList }) {
        setMessages(prev=>[...prev,...messageList])
      },
    );

    instance.on("tokenWillExpire", function (zim, { second }) {
      console.log("tokenWillExpire", second);
      // You can call the renewToken method to renew the token.
      // To generate a new Token, refer to the Prerequisites.
      zim
        .renewToken(selectedUser==="Teena"?tokenA:tokenB)
        .then(function () {
          console.log("Token renewed successfully.");
        })
        .catch(function (err) {
          console.log(err);
        });
    });
    return ()=> {
      instance.destroy();
    }
  }, []);

  useEffect(()=>{
    if(messageEndRef.current){
      messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  },[messages])

  const handleLogin = () => {
   const info = {userID:selectedUser, userName:selectedUser==="Teena"?"Teena":"Muskan"};
   setUserInfo(info);

   const loginToken = selectedUser === "Teena" ? tokenA : tokenB;
   if(zimInstance){
   zimInstance
     .login(info , loginToken)
     .then(function () {
      setIsLoggedIn(true);
       console.log("Login successful.");
     })
     .catch(function (err) {
       console.log("Login failed");
     });
    }else{
      console.log("instance error")
    }
  }


  const handleSendMessage = () => {
    if(!isLoggedIn){
      return;
    }
    const toConversationID = selectedUser === "Teena" ? "Muskan" : "Teena";
    const conversationType = 0; 
    const config = {
      priority: 1, 
    };
    const messageTextObj = { type: 1, message: messageText };

    zimInstance
      .sendMessage(
        messageTextObj,
        toConversationID,
        conversationType,
        config,
      )
      .then(function ({ message }) {
        setMessages(prev=>[...prev,message])
      })
      .catch(function (err) {
       console.log(err);
      });
      setMessageText('');
  }

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([],{
      hour: '2-digit',
      minute: '2-digit',
   });
  }

  return (
    <div
      className="w-full h-[100vh] p-[20px] flex items-center flex-col"
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "100% 100%",
      }}
    >
      <h1 className="text-white font-bold text-[30px]">Real Time Chat App</h1>
      {!isLoggedIn ? (
        <div className="w-[90%] max-w-[600px] h-[400px] overflow-auto p-[20px] backdrop-blur shadow-2xl bg-[#00000020] mt-[30px] rounded-xl flex flex-col items-center justify-center gap-[30px] border-2 border-gray-700">
          <h1 className="text-[30px] font-semibold text-white">Select User</h1>
          <select
            className="px-[50px] rounded-xl py-[5px] bg-[#1f2525] text-white flex justify-start"
            onChange={(e) => setSelectedUser(e.target.value)}
            value={selectedUser}
          >
            <option value="Teena">Teena</option>
            <option value="Muskan">Muskan</option>
          </select>
          <button className="p-[10px] bg-white font-semibold cursor-pointer text-black rounded-lg w-[100px]" onClick={handleLogin}>
            Login
          </button>
        </div>
      ) : (
        <div className='w-[90%]  max-w-[800px] h-[600px] overflow-auto p-[20px] backdrop-blur shadow-2xl bg-[#00000020] mt-[30px] rounded-xl flex flex-col items-center justify-start gap-[30px] border-2 border-gray-700'>
      <h2 className='text-white text-[20px]'>{userInfo.userName} <span className='text-gray-400'>chatting with</span> {selectedUser==="Teena"?"Muskan":"Teena"}</h2>
      <div className='w-full h-[1px] bg-gray-800'></div>
      <div className='rounded-2xl w-full p-[20px] flex flex-col gap-[10px] h-[400px] overflow-auto '>
        {messages.map((msg,index)=>{
          const isOwnMessage = msg.senderUserID === userInfo.userID;
          return <div key={index} className={`flex  ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
          <div className={`px-[20px] py-[10px] shadow-lg ${isOwnMessage ? 'bg-[#0f1010]  rounded-br-0 rounded-t-2xl rounded-bl-2xl' : 'bg-[#1c2124] rounded-bl-0 rounded-t-2xl rounded-br-2xl'} text-white`}>
            <div>{msg.message}</div>
            <div className='text-[13px] text-gray-400'>{formatTime(msg.timestamp)}</div>
          </div>
        
        </div>
        })}
        <div ref={messageEndRef}/>
        <div className='flex items-center justify-center gap-[20px] w-full h-[100px] fixed bottom-0 px-[20px]'>
          <input type='text' placeholder='message' className='rounded-2xl bg-gray-700 outline-none text-white px-[20px] placeholder-white w-full' onChange={(e) => setMessageText(e.target.value)} value={messageText}/>
          <button className="p-[10px] bg-white text-black rounded-2xl w-[100px] font-semibold" onClick={handleSendMessage}>Send</button>
        </div>
        </div>
    </div>
    
  )
}
</div>
  )
}

export default App
