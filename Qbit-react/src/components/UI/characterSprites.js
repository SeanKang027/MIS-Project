// 所有角色的 sprite 路徑集中管理
// PhaserGame / InfiniteVillageScene / DungeonScene 統一從這裡讀取

import p1FrontStatic from '../../assets/tsaichi/player1/playerMan1FrontStatic.png';
import p1FrontMoving from '../../assets/tsaichi/player1/playerMan1FrontMoving.png';
import p1BackStatic  from '../../assets/tsaichi/player1/playerMan1BackStatic.png';
import p1BackMoving  from '../../assets/tsaichi/player1/playerMan1BackMoving.png';
import p1LeftStatic  from '../../assets/tsaichi/player1/playerMan1LeftStatic.png';
import p1LeftMoving  from '../../assets/tsaichi/player1/playerMan1LeftMoving.png';
import p1RightStatic from '../../assets/tsaichi/player1/playerMan1RightStatic.png';
import p1RightMoving from '../../assets/tsaichi/player1/playerMan1RightMoving.png';

import p2FrontStatic from '../../assets/tsaichi/player2_knight/front_static.png';
import p2FrontMoving from '../../assets/tsaichi/player2_knight/front_moving.png';
import p2BackStatic  from '../../assets/tsaichi/player2_knight/back_static.png';
import p2BackMoving  from '../../assets/tsaichi/player2_knight/back_moving.png';
import p2LeftStatic  from '../../assets/tsaichi/player2_knight/left_static.png';
import p2LeftMoving  from '../../assets/tsaichi/player2_knight/left_moving.png';
import p2RightStatic from '../../assets/tsaichi/player2_knight/right_static.png';
import p2RightMoving from '../../assets/tsaichi/player2_knight/right_moving.png';

import p3FrontStatic from '../../assets/tsaichi/player3_studentGirl/front_static.png';
import p3FrontMoving from '../../assets/tsaichi/player3_studentGirl/front_moving.png';
import p3BackStatic  from '../../assets/tsaichi/player3_studentGirl/back_static.png';
import p3BackMoving  from '../../assets/tsaichi/player3_studentGirl/back_moving.png';
import p3LeftStatic  from '../../assets/tsaichi/player3_studentGirl/left_static.png';
import p3LeftMoving  from '../../assets/tsaichi/player3_studentGirl/left_moving.png';
import p3RightStatic from '../../assets/tsaichi/player3_studentGirl/right_static.png';
import p3RightMoving from '../../assets/tsaichi/player3_studentGirl/right_moving.png';

import p4FrontStatic from '../../assets/tsaichi/player4_studentBoy/front_static.png';
import p4FrontMoving from '../../assets/tsaichi/player4_studentBoy/front_moving.png';
import p4BackStatic  from '../../assets/tsaichi/player4_studentBoy/back_static.png';
import p4BackMoving  from '../../assets/tsaichi/player4_studentBoy/back_moving.png';
import p4LeftStatic  from '../../assets/tsaichi/player4_studentBoy/left_static.png';
import p4LeftMoving  from '../../assets/tsaichi/player4_studentBoy/left_moving.png';
import p4RightStatic from '../../assets/tsaichi/player4_studentBoy/right_static.png';
import p4RightMoving from '../../assets/tsaichi/player4_studentBoy/right_moving.png';

import p5FrontStatic from '../../assets/tsaichi/player5_witch/front_static.png';
import p5FrontMoving from '../../assets/tsaichi/player5_witch/front_moving.png';
import p5BackStatic  from '../../assets/tsaichi/player5_witch/back_static.png';
import p5BackMoving  from '../../assets/tsaichi/player5_witch/back_moving.png';
import p5LeftStatic  from '../../assets/tsaichi/player5_witch/left_static.png';
import p5LeftMoving  from '../../assets/tsaichi/player5_witch/left_moving.png';
import p5RightStatic from '../../assets/tsaichi/player5_witch/right_static.png';
import p5RightMoving from '../../assets/tsaichi/player5_witch/right_moving.png';

import p7FrontStatic from '../../assets/tsaichi/player7_bunny/front_idle_original.png';
import p7FrontMoving from '../../assets/tsaichi/player7_bunny/front_walk_original.png';
import p7BackStatic  from '../../assets/tsaichi/player7_bunny/back_idle_original.png';
import p7BackMoving  from '../../assets/tsaichi/player7_bunny/back_walk_original.png';
import p7LeftStatic  from '../../assets/tsaichi/player7_bunny/left_idle_original.png';
import p7LeftMoving  from '../../assets/tsaichi/player7_bunny/left_walk_original.png';
import p7RightStatic from '../../assets/tsaichi/player7_bunny/right_idle_original.png';
import p7RightMoving from '../../assets/tsaichi/player7_bunny/right_walk_original.png';

import p9FrontStatic from '../../assets/tsaichi/player9_bear/bear_front_idle_original.png';
import p9FrontMoving from '../../assets/tsaichi/player9_bear/bear_front_walk_original.png';
import p9BackStatic  from '../../assets/tsaichi/player9_bear/bear_back_idle_original.png';
import p9BackMoving  from '../../assets/tsaichi/player9_bear/bear_back_walk_original.png';
import p9LeftStatic  from '../../assets/tsaichi/player9_bear/bear_left_idle_original.png';
import p9LeftMoving  from '../../assets/tsaichi/player9_bear/bear_left_walk_original.png';
import p9RightStatic from '../../assets/tsaichi/player9_bear/bear_right_idle_original.png';
import p9RightMoving from '../../assets/tsaichi/player9_bear/bear_right_walk_original.png';

import p8FrontStatic from '../../assets/tsaichi/player8_fox/fox_front_idle_original.png';
import p8FrontMoving from '../../assets/tsaichi/player8_fox/fox_front_walk_original.png';
import p8BackStatic  from '../../assets/tsaichi/player8_fox/fox_back_idle_original.png';
import p8BackMoving  from '../../assets/tsaichi/player8_fox/fox_back_walk_original.png';
import p8LeftStatic  from '../../assets/tsaichi/player8_fox/fox_left_idle_original.png';
import p8LeftMoving  from '../../assets/tsaichi/player8_fox/fox_left_walk_original.png';
import p8RightStatic from '../../assets/tsaichi/player8_fox/fox_right_idle_original.png';
import p8RightMoving from '../../assets/tsaichi/player8_fox/fox_right_walk_original.png';

import p6FrontStatic from '../../assets/tsaichi/player6_delivery/front_static.png';
import p6FrontMoving from '../../assets/tsaichi/player6_delivery/front_moving.png';
import p6BackStatic  from '../../assets/tsaichi/player6_delivery/back_static.png';
import p6BackMoving  from '../../assets/tsaichi/player6_delivery/back_moving.png';
import p6LeftStatic  from '../../assets/tsaichi/player6_delivery/left_static.png';
import p6LeftMoving  from '../../assets/tsaichi/player6_delivery/left_moving.png';
import p6RightStatic from '../../assets/tsaichi/player6_delivery/right_static.png';
import p6RightMoving from '../../assets/tsaichi/player6_delivery/right_moving.png';


export const CHARACTER_SETS = {
  player1: {
    frontStatic: p1FrontStatic, frontMoving: p1FrontMoving,
    backStatic:  p1BackStatic,  backMoving:  p1BackMoving,
    leftStatic:  p1LeftStatic,  leftMoving:  p1LeftMoving,
    rightStatic: p1RightStatic, rightMoving: p1RightMoving,
    preview:     p1FrontStatic,
    name: '冒險者',
  },
  player2_knight: {
    frontStatic: p2FrontStatic, frontMoving: p2FrontMoving,
    backStatic:  p2BackStatic,  backMoving:  p2BackMoving,
    leftStatic:  p2LeftStatic,  leftMoving:  p2LeftMoving,
    rightStatic: p2RightStatic, rightMoving: p2RightMoving,
    preview:     p2FrontStatic,
    name: '騎士',
  },
  player3_studentGirl: {
    frontStatic: p3FrontStatic, frontMoving: p3FrontMoving,
    backStatic:  p3BackStatic,  backMoving:  p3BackMoving,
    leftStatic:  p3LeftStatic,  leftMoving:  p3LeftMoving,
    rightStatic: p3RightStatic, rightMoving: p3RightMoving,
    preview:     p3FrontStatic,
    name: '女學生',
  },
  player4_studentBoy: {
    frontStatic: p4FrontStatic, frontMoving: p4FrontMoving,
    backStatic:  p4BackStatic,  backMoving:  p4BackMoving,
    leftStatic:  p4LeftStatic,  leftMoving:  p4LeftMoving,
    rightStatic: p4RightStatic, rightMoving: p4RightMoving,
    preview:     p4FrontStatic,
    name: '男學生',
  },
  player5_witch: {
    frontStatic: p5FrontStatic, frontMoving: p5FrontMoving,
    backStatic:  p5BackStatic,  backMoving:  p5BackMoving,
    leftStatic:  p5LeftStatic,  leftMoving:  p5LeftMoving,
    rightStatic: p5RightStatic, rightMoving: p5RightMoving,
    preview:     p5FrontStatic,
    name: '女巫',
  },
  player7_bunny: {
    frontStatic: p7FrontStatic, frontMoving: p7FrontMoving,
    backStatic:  p7BackStatic,  backMoving:  p7BackMoving,
    leftStatic:  p7LeftStatic,  leftMoving:  p7LeftMoving,
    rightStatic: p7RightStatic, rightMoving: p7RightMoving,
    preview:     p7FrontStatic,
    name: '兔子',
  },
  player9_bear: {
    frontStatic: p9FrontStatic, frontMoving: p9FrontMoving,
    backStatic:  p9BackStatic,  backMoving:  p9BackMoving,
    leftStatic:  p9LeftStatic,  leftMoving:  p9LeftMoving,
    rightStatic: p9RightStatic, rightMoving: p9RightMoving,
    preview:     p9FrontStatic,
    name: '熊熊',
  },
  player8_fox: {
    frontStatic: p8FrontStatic, frontMoving: p8FrontMoving,
    backStatic:  p8BackStatic,  backMoving:  p8BackMoving,
    leftStatic:  p8LeftStatic,  leftMoving:  p8LeftMoving,
    rightStatic: p8RightStatic, rightMoving: p8RightMoving,
    preview:     p8FrontStatic,
    name: '狐狸',
  },
  player6_delivery: {
    frontStatic: p6FrontStatic, frontMoving: p6FrontMoving,
    backStatic:  p6BackStatic,  backMoving:  p6BackMoving,
    leftStatic:  p6LeftStatic,  leftMoving:  p6LeftMoving,
    rightStatic: p6RightStatic, rightMoving: p6RightMoving,
    preview:     p6FrontStatic,
    name: '外送員',
  },
};

export const DEFAULT_CHAR = 'player1';

// key 加入帳號，避免不同帳號共用同一設定
export const lsCharKey = (account) => `qbit_equip_char_${account || ''}`;

export const getCharSprites = (account) =>
  CHARACTER_SETS[localStorage.getItem(lsCharKey(account)) || DEFAULT_CHAR] || CHARACTER_SETS.player1;
