import React from "react";
import SocialSidebar from "./SocialSidebar";

const FooterSidebar: React.FC = () => {
    

  return (
    <aside className="w-full flex-shrink-0 order-3 lg:order-1 lg:w-full lg:h-full">
      <div className="lg:h-full lg:overflow-y-auto custom-scrollbar pr-1">
        <SocialSidebar />
      </div>    
    </aside>
  );
};

export default FooterSidebar;
