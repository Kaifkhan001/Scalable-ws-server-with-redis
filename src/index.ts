import { WebSocketServer, WebSocket } from 'ws';
import { RedisManager } from './RedisManager';
import getRandomId from './utils/getRandomId';

const wss = new WebSocketServer({ port: 8080 });
const wss01 = new WebSocketServer({ port: 8081 });

const subscription: {[key in string]: {
    ws: WebSocket,
    rooms: string[]
}} = {

}

const isSubscribed: {[key in string]: boolean} = {
    
}

setInterval(() => {
    console.log("Subscription:- ", subscription);
}, 10000);

 function isSubscribedOnce(room: string){
        const isTrue = Object.keys(isSubscribed).includes(room);
        if(isTrue) return false;
        else {
            isSubscribed[room] = true;
            return true;
        }
}

wss.on('connection', function connection(ws) {
  ws.on('error', console.error);
  const id = getRandomId();
  subscription[id] = {
    ws: ws,
    rooms: []
  }

   


  ws.on('message', async function message(data) {
    const parsedData = JSON.parse(data as unknown as string);
    console.log("Parsed message coming from 8080:- ", parsedData);

    if(parsedData.type == "SUBSCRIBE"){
        console.log("isTrue:- ", isSubscribedOnce(parsedData.room))
        if(!subscription[id].rooms.includes(parsedData.room)) subscription[id].rooms.push(parsedData.room);
        if(isSubscribedOnce(parsedData.room)){
           RedisManager.getInstance().ClientSubscribe.subscribe(parsedData.room, (message) => {
            console.log("Got your message in 8080:- ", message);
               Object.values(subscription).forEach(({ws, rooms}) => {
                  if(rooms.includes(parsedData.room)){
                    ws.send(message);
                  }
               })
           })
        }
    }
    if(parsedData.type == "UNSUBSCRIBE"){
       subscription[id].rooms = subscription[id].rooms.filter((x) => x != parsedData.room);
       if(isLastPersonLeftRoom(parsedData.room)){
        RedisManager.getInstance().ClientSubscribe.unsubscribe(parsedData.room);
       }
    }

    if(parsedData.type == "sendMessage"){
        const message = parsedData.message;
        const room = parsedData.room;
        console.log("Publisshing values:- ", room, message);
        RedisManager.getInstance().CLientPublish.publish(room, message);
    }
  });

  ws.send('something');
});

wss01.on('connection', function connection(ws) {
  ws.on('error', console.error);
   const id = getRandomId();
  subscription[id] = {
    ws: ws,
    rooms: []
  }

 ws.on('message', async function message(data) {
    const parsedData = JSON.parse(data as unknown as string);
    console.log("Parsed message coming from the client 8081:- ", parsedData);
    if(parsedData.type == "SUBSCRIBE"){
      if(!subscription[id].rooms.includes(parsedData.room)) subscription[id].rooms.push(parsedData.room);
        if(isSubscribedOnce(parsedData.room)){
           RedisManager.getInstance().ClientSubscribe.subscribe(parsedData.room, (message) => {
            console.log("Got your message in 8081:- ", message);
               Object.values(subscription).forEach(({ws, rooms}) => {
                  if(rooms.includes(parsedData.room)){
                    ws.send(message);
                  }
               })
           })
        }
    }
    if(parsedData.type == "UNSUBSCRIBE"){
       subscription[id].rooms = subscription[id].rooms.filter((x) => x != parsedData.room);
       if(isLastPersonLeftRoom(parsedData.room)){
        RedisManager.getInstance().ClientSubscribe.unsubscribe(parsedData.room);
       }
    }

   
    if(parsedData.type == "sendMessage"){
        const message = parsedData.message;
        const room = parsedData.room;
        console.log("Publisshing values:- ", room, message);
        RedisManager.getInstance().CLientPublish.publish(room, message);
    }
  });

  ws.send('something from wss01');
});

function isLastPersonLeftRoom(roomId: string){
  let intrestedUser = 0;
  Object.values(subscription).forEach(({ws,rooms}) => {
    if(rooms.includes(roomId)){
      intrestedUser++;
    }
  })

  if(intrestedUser == 0){
    return true;
  }

  return false;
}