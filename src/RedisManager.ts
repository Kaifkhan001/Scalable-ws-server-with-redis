import { createClient, RedisClientType } from "redis";

export class RedisManager {
    ClientSubscribe: RedisClientType;
    CLientPublish : RedisClientType;
    private static instance: RedisManager;

    private constructor(){
        this.ClientSubscribe = createClient();
        this.ClientSubscribe.connect();
        this.CLientPublish = createClient();
        this.CLientPublish.connect();
    }

    static getInstance(){
        if(!this.instance){
            this.instance = new RedisManager();
        }

        return this.instance;
    }

    

}