import { useRef } from "react";
import Hero from "../Component/Hero/Hero";
import HomeProfile from "../Component/HomeProfile/HomeProfile";
import HomeGateway from "../Component/HomeGateway/HomeGateway";
import PortraitTraveler from "../Component/PortraitTraveler/PortraitTraveler";
import { useReducedMotionPreference } from "../hooks/useMediaPreferences";
import { useSEO } from "../hooks/useSEO";
import { SEO_DATA } from "../seo/seoConfig";
import profileStyles from "../Component/HomeProfile/HomeProfile.module.scss";

const HomePage = () => {
  useSEO(SEO_DATA.home);

  const reducedMotion = useReducedMotionPreference();
  const heroPortraitSlotRef = useRef(null);
  const profileFrameRef = useRef(null);
  const profileImgRef = useRef(null);
  const travelerControlled = !reducedMotion;

  return (
    <div style={{ backgroundColor: "#050505", overflowX: "clip" }}>
      <Hero
        portraitSlotRef={heroPortraitSlotRef}
        travelerControlled={travelerControlled}
      />
      <HomeProfile
        frameRef={profileFrameRef}
        imgRef={profileImgRef}
        travelerControlled={travelerControlled}
      />
      {travelerControlled && (
        <PortraitTraveler
          heroSlotRef={heroPortraitSlotRef}
          profileFrameRef={profileFrameRef}
          profileImgRef={profileImgRef}
          landedClassName={profileStyles.landed}
        />
      )}
      <HomeGateway />
    </div>
  );
};

export default HomePage;
