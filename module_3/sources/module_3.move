module module_3_wro::hero; 
    // ========= IMPORTS =========
    use std::string::String;
    use sui::coin::{Self, Coin};
    use sui::sui::SUI;
    use sui::event;
    
    // ========= CONSTANTS =========
    const EInvalidPrice: u64 = 0;
    
    // ========= STRUCTS =========
    public struct Hero has key, store {
        id: UID,
        name: String,
        image_url: String,
        power: u64,
    }

    public struct ListHero has key, store {
        id: UID, // 1. The id of the ListHero
        nft: Hero, // 2. The nft object
        price: u64, // 3. The price of the Hero
        seller: address, // 4. The seller of the Hero
    }

    public struct HeroMetadata has key, store {
        id: UID, // 1. The id of the HeroMetadata
        timestamp: u64, // 2. The timestamp of the HeroMetadata
    }

    // ========= EVENTS =========

    public struct HeroListed has copy, drop {
        // TODO: Add the fields for the HeroListed
        id: object::ID, // 1. The id of the HeroListed
        price: u64, // 2. The price of the Hero
        seller: address, // 3. The seller of the Hero
        timestamp: u64, // 4. The timestamp of the HeroListed
    }

    public struct HeroBought has copy, drop {
        // TODO: Add the fields for the HeroBought
        id: object::ID, // 1. The id of the HeroBought
        price: u64, // 2. The price of the Hero
        buyer: address, // 3. The buyer of the Hero
        seller: address, // 4. The seller of the Hero
        timestamp: u64, // 5. The timestamp of the HeroBought
    }

    // ========= FUNCTIONS =========

    #[allow(lint(self_transfer))]
    public fun create_hero(name: String, image_url: String, power: u64,  ctx: &mut TxContext) {
        let hero = Hero {
            id: object::new(ctx),
            name,
            image_url,
            power
        };

        let hero_metadata = HeroMetadata {
            id: object::new(ctx), // TODO: Create the HeroMetadata object,
            timestamp: tx_context::epoch_timestamp_ms(ctx),// TODO: Get the epoch timestamp ,
        };

        transfer::transfer(hero, ctx.sender());

        transfer::public_freeze_object(hero_metadata);
    }



    public fun list_hero(nft: Hero, price: u64, ctx: &mut TxContext) {
        // TODO: Define the ListHero object,
        let list_hero = ListHero {
            // TODO: Define the fields for the ListHero object
            id: object::new(ctx),// 1. Create the object id for the ListHero object
            nft,// 2. The nft object
            price,// 3. The price of the Hero
            seller: ctx.sender(),// 4. The seller of the Hero (the sender)
        };

        // TODO: Emit the HeroListed event
        event::emit(HeroListed {
            id: object::id(&list_hero),
            price,
            seller: ctx.sender(),
            timestamp: tx_context::epoch_timestamp_ms(ctx),
        });
        // TODO: Share the ListHero object 
        transfer::public_share_object(list_hero);
        
    }

    public fun buy_hero(list_hero: ListHero, coin: Coin<SUI>, ctx: &mut TxContext) {
        let ListHero { id, nft, price, seller } = list_hero;// TODO: Deconstruct the ListHero object
        assert!(coin::value(&coin) == price, EInvalidPrice);
        // TODO: Transfer the coin to the seller
        transfer::public_transfer(coin, seller);
        // TODO: Transfer the Hero object to the sender
        transfer_hero(nft, ctx.sender());
        // TODO: Emit the HeroBought event
        event::emit(HeroBought {
            id: object::uid_to_inner(&id),
            price,
            buyer: ctx.sender(),
            seller,
            timestamp: tx_context::epoch_timestamp_ms(ctx),
        });
        // TODO: Destroy the ListHero object
        object::delete(id);
    }

    public fun transfer_hero(hero: Hero, to: address) {
        transfer::public_transfer(hero, to);
    }

    // ========= GETTER FUNCTIONS =========
    
    #[test_only]
    public fun hero_name(hero: &Hero): String {
        hero.name
    }

    #[test_only]
    public fun hero_image_url(hero: &Hero): String {
        hero.image_url
    }

    #[test_only]
    public fun hero_power(hero: &Hero): u64 {
        hero.power
    }

    #[test_only]
    public fun hero_id(hero: &Hero): ID {
        object::id(hero)
    }





