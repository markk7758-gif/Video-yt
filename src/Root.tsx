import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/goose/Bridge";
import { CastSheet } from "./videos/pigeon/CastSheet";
import { BridgeShort as PigeonShort, BRIDGE_FRAMES as PIGEON_FRAMES } from "./videos/pigeon/Bridge";
import { EtcVideo, ETC_FRAMES } from "./videos/etc/Etc";
import { EtcTeaser, TEASER_FRAMES } from "./videos/etc/Teaser";
import { FaceSheet, PeopleSheet } from "./videos/etc/FaceSheet";
import { Dam25, DAM_FRAMES } from "./videos/etc/Dam25";
import { EtcFull, FULL_FRAMES } from "./videos/etc/Full";
import { ChannelIcon } from "./videos/etc/ChannelIcon";
import { ChannelBanner } from "./videos/etc/ChannelBanner";
import { Thumbnail } from "./videos/etc/Thumbnail";
import { Unit3, U3_FRAMES } from "./videos/u3/Unit3";
import { BridgeShort as TruceShort, BRIDGE_FRAMES as TRUCE_FRAMES } from "./videos/truce/Bridge";

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="CastSheet" component={CastSheet} durationInFrames={30} fps={30} width={1080} height={1920} />
  <Composition id="CherAmi" component={PigeonShort} durationInFrames={PIGEON_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="ChristmasTruce" component={TruceShort} durationInFrames={TRUCE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="GooseKing" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="EtcFull" component={EtcFull} durationInFrames={FULL_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="EtcThumbnail" component={Thumbnail} durationInFrames={1} fps={30} width={2560} height={1440} />
  <Composition id="ChannelBanner" component={ChannelBanner} durationInFrames={1} fps={30} width={2560} height={1440} />
  <Composition id="ChannelIcon" component={ChannelIcon} durationInFrames={1} fps={30} width={800} height={800} />
  <Composition id="U3Full" component={Unit3} durationInFrames={U3_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="U3Drawings" component={Unit3} defaultProps={{ drawings: true }} durationInFrames={Math.ceil(U3_FRAMES / 4)} fps={7.5} width={1920} height={1080} />
  <Composition id="EtcFullDrawings" component={EtcFull} defaultProps={{ drawings: true }} durationInFrames={Math.ceil(FULL_FRAMES / 4)} fps={7.5} width={1920} height={1080} />
  <Composition id="DamIntro" component={Dam25} durationInFrames={DAM_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="PeopleSheet" component={PeopleSheet} durationInFrames={30} fps={30} width={1920} height={1080} />
  <Composition id="FaceSheet" component={FaceSheet} durationInFrames={30} fps={30} width={1920} height={1080} />
  <Composition id="EtcTeaser" component={EtcTeaser} durationInFrames={TEASER_FRAMES} fps={30} width={1920} height={1080} />
  <Composition id="EtcChemiosmosis" component={EtcVideo} durationInFrames={ETC_FRAMES} fps={30} width={1920} height={1080} />
  </>
);
