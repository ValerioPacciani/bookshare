// componente per la renderizzazione dinamica dei badge a seconda dei valori 

import { useState } from "react"


const TooltipBadge = ({badgetype,badgevalue,threshold,className,level}) => {
    return (
        <div className={className}>
        <span>
            this Badge means that your {badgetype} {" "}
            reached {threshold}


            
        </span>
        <span>
            At this moment you have {badgevalue}
        </span>
        </div>
    )


}




const BadgeViewer = ({loanNumber,bookNumber,years,trustiness}) => {
    const [badgeType, setBadgeType] = useState(null);
    const [badgeValue,setBadgevalue] = useState(null);
    const [showTooltip,setShowTooltip] = useState(false);
    const [threshold,setTreshold] = useState(null);

    return (    
        <div className="relative w-full h-24 justify-center flex flex-row gap-8 mt-4">
            <TooltipBadge threshold={threshold} badgetype={badgeType} badgevalue={badgeValue} className={` ${!showTooltip ? "hidden" : "block"}  absolute bottom-full left-1/2 -translate-x-1/2 border p-3 border-black rounded-xl min-h-12 bg-slate-500 mb-3 text-sm text-white flex flex-col items-center justify-center `}></TooltipBadge>
            {(() => {
                if (loanNumber >= 100 ) {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("loan completed count"),setBadgevalue(loanNumber),setTreshold(100),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setTreshold(null),setBadgeType(null),setShowTooltip(false)}} src= "/Badges/GoldLoanCountBadge.svg"></img>    
                } 
                if (loanNumber >= 25) {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("loan completed count"),setBadgevalue(loanNumber),setTreshold(25),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setTreshold(null),setBadgeType(null),setShowTooltip(false)}}src= "/Badges/SilverLoanCountBadge.svg"></img> 
                }
                if (loanNumber >= 1) {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("loan completed count"),setBadgevalue(loanNumber),setTreshold(1),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setTreshold(null),setBadgeType(null),setShowTooltip(false)}}src= "/Badges/BronzeLoanCountBadge.svg"></img> 
                }
                else {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("loan completed count"),setBadgevalue(loanNumber),setTreshold(0),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setTreshold(null),setBadgeType(null),setShowTooltip(false)}}src= "/Badges/NoBadge.svg">

                    </img>
                }
            }) ()}
            

            {(() => {
                if (bookNumber >= 100 ) {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("registered book count"),setTreshold(100),setBadgevalue(bookNumber),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setTreshold(null),setBadgeType(null),setShowTooltip(false)}} src= "/Badges/GoldBookCountBadge.svg"></img>    
                } 
                if (bookNumber >= 50) {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("registered book count"),setTreshold(50),setBadgevalue(bookNumber),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setTreshold(null),setBadgeType(null),setShowTooltip(false)}}src= "/Badges/SilverBookCountBadge.svg"></img> 
                }
                if (bookNumber >= 10) {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("registered book count"),setTreshold(10),setBadgevalue(bookNumber),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setTreshold(null),setBadgeType(null),setShowTooltip(false)}}src= "/Badges/BronzeBookCountBadge.svg"></img> 
                }
                else {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("registered book count"),setTreshold(0),setBadgevalue(bookNumber),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setTreshold(null),setBadgeType(null),setShowTooltip(false)}}src= "/Badges/NoBadge.svg"></img>
                }
            }) ()}

            {(() => {
                if (trustiness >= 100 ) {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("trustiness"),setTreshold(100),setBadgevalue(trustiness),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setBadgeType(null),setTreshold(null),setShowTooltip(false)}} src= "/Badges/TrustinessMaxBadge.svg"></img>    
                } 
                if (trustiness >= 75) {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("trustiness"),setTreshold(75),setBadgevalue(trustiness),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setBadgeType(null),setTreshold(null),setShowTooltip(false)}}src= "/Badges/TrustinessMediumBadge.svg"></img> 
                }
                if (trustiness >= 60) {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("trustiness"),setTreshold(60),setBadgevalue(trustiness),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setTreshold(null),setBadgeType(null),setShowTooltip(false)}}src= "/Badges/TrustinessMediumLowBadge.svg"></img> 
                }
                if (trustiness > 0) {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("trustiness"),setTreshold("under 60"),setBadgevalue(trustiness),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setBadgeType(null),setShowTooltip(false)}}src= "/Badges/TrustinessLowBadge.svg"></img> 
                }
                else {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("trustiness"),setTreshold(0),setBadgevalue(trustiness),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setBadgeType(null),setTreshold(null),setShowTooltip(false)}}src= "/Badges/NoBadge.svg"></img>
                }
            }) ()}


            {(() => {
                if (years >= 10 ) {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("time registered"),setTreshold(10),setBadgevalue(years),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setTreshold(null),setBadgeType(null),setShowTooltip(false)}}src= "/Badges/TimeRegisteredTen.svg"></img>    
                } 
                if (years >= 5) {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("time registered"),setTreshold(5),setBadgevalue(years),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setTreshold(null),setBadgeType(null),setShowTooltip(false)}}src= "/Badges/TimeRegisteredFive.svg"></img> 
                }
                if (years >= 1) {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("time registered"),setTreshold(1),setBadgevalue(years),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setTreshold(null),setBadgeType(null),setShowTooltip(false)}}src= "/Badges/TimeRegisteredOne.svg"></img> 
                }
                
                else {
                    return <img className="hover:-translate-y-1.5 transition-all cursor-help" onMouseEnter={()=> {setBadgeType("time registered"),setTreshold(0),setBadgevalue(years),setShowTooltip(true)}} onMouseLeave={() => {setBadgeType(null),setTreshold(null),setBadgeType(null),setShowTooltip(false)}}src= "/Badges/NoBadge.svg"></img>
                }
            }) ()}

        </div>

    )



}

export default BadgeViewer