import { useRef, useState } from "react"
import Navbar from "../components/Navbar"
import axiosClient from "../api/axiosConfig"
import { useEffect } from "react"

import { MapContainer } from "react-leaflet/MapContainer";
import { TileLayer } from "react-leaflet/TileLayer";
import { Marker } from "react-leaflet/Marker";
import { Popup } from "react-leaflet/Popup";
import { useMapEvents } from "react-leaflet/hooks";


const LocationEventHandler  = ({onClickCoords}) => { //componente per gestire l'evento, leaflet ha bisogno di un componente figlio, non puo essere gestito dal padre
        
    
    useMapEvents({
            click: (e) => {
                const lat = e.latlng.lat;
                const lng = e.latlng.lng;
                onClickCoords({lat,lng});
            }
        })
    
    
    return null;
}



const Settings = () => {

//coordinate manuali
const [manualCoords,setManualCoords] = useState({lat:41.89193,lng:12.51133})


const handleSubmit = async (e) => {
        let lat = null;
        let long = null;

        e.preventDefault();
        console.log("manual coords",manualCoords)
        lat =manualCoords.lat;
        long = manualCoords.lng;
        try {
          const Resp = await axiosClient.put("api/user/update/user_location",{long : long , lat : lat})

          console.log("msg", Resp.data)
          

        } catch (error) {
            //TODO MOSTRARE ERRORI NELLA PAGINA
            console.error(error?.response.data.message)
        }
    }


//impostazioni profilo

const [isCheckedBooks,setIsCheckedBooks] = useState()
const [isCheckedLoans,setIsCheckedLoans] = useState()
const [isCheckedExternalLinks,setIsCheckedExternalLinks] = useState()

const[geoSetting, setGeoSetting] = useState("")

const [userData,setUserData] = useState(null);

const [formCurrentValues,setformCurrentValues] = useState({
    name : "",
    surname :"",
    display_name :"",

    external_links : {
        facebook : "",
        instagram : "",
        telegram :"",
        whatsapp:"",

    },
})

//funzione aggiornamento flag 
const updateGeoSetting = async(geoStatus) => {
    
    try {
        const Resp = await axiosClient.put("api/user/update/geo_flag",{status : geoStatus})
        console.log("geo update",Resp.data)
        if (Resp.data.message ==="true") {
            setGeoSetting("auto")
        } else if (Resp.data.message ==="false") {
            setGeoSetting("manual")
        }
    } catch (e) {
        console.log (e.data.response.message)
    }
} 




//Dati DELLA VISIBILITà del profilo

const handleCheckboxChangeBooks = (e) => {
    setIsCheckedBooks(e.target.checked)
}
const handleCheckboxChangeLoans = (e) => {
    setIsCheckedLoans(e.target.checked)
}
const handleCheckboxChangeExternalLinks = (e) => {
    setIsCheckedExternalLinks(e.target.checked)
}

//PROFILO
const handleInput = (e) => {
    const {name, value} = e.target //prendo dinamicamente tutti gli input
    setformCurrentValues(prev => ({
        ...prev,
        [name] : value //li inserisco nella struttura che gia ho 
    }))
}
//LINKS 
//TODO perchè non funziona?
const handleLinksInput = (e) => {
    const {name,value} = e.target
    setformCurrentValues(prev => ({
        ...prev,
        external_links : { //Stesso concetto di prima ma è nested ,quindi devo applicare lo spread due volte
            ...prev.external_links,
            [name] : value 
        }
    }))
}

//raccolgo i dati del profilo
const retrieveProfileData = async () => {
    try {
        const respdata = await axiosClient.get("api/user/data")
        setUserData(respdata.data);
        const lat = respdata.data.location.coordinates[0]
        const lng = respdata.data.location.coordinates[1]
        setManualCoords({lat,lng})
        if(respdata.data.geoSettingAuto) {
            setGeoSetting("auto")
        } else if (!respdata.data.geoSettingAuto) {
            setGeoSetting("manual")
        }
        console.log("first lat =" + lat + "long:" + lng)
        console.log("data",respdata.data)

    } catch (e) {
        console.log(e.message)
    }
}

//raccolgo i dati gia inviati 
const retrievePreferences = async() => {
    try {
        const pref = await axiosClient.get("/api/user/retrieve_pref")
        console.log(pref.data)

        //variabile di appoggio
        const visibility = pref.data.Upref.profile_visibility

      // Aggiorniamo i singoli stati dei checkbox con i valori del DB
      
      setIsCheckedBooks(visibility.books ?? false)
      setIsCheckedExternalLinks(visibility.external_links ?? false)
      setIsCheckedLoans(visibility.loans ?? false)
       

    } catch (e) 
    {
        console.log(e)
    }
}

//invio i dati delle modifiche al db (dati del profilo)

const HandleProfileDataModification = async() => {
    try {
        const values = formCurrentValues
        
        const resp = await axiosClient.put("/api/user/update", formCurrentValues)
        console.log(resp.data)
        console.log("payload",values)
        alert("data updated!");

    } catch (e) {
        console.log(e.response?.data?.message || e.message)
    }
  
}

//salvo i dati delle preferenze e le mando al db
const HandleSavePreferences = async() => {
    const prefMap = {
       
        loans : isCheckedLoans,
        books : isCheckedBooks,
        external_links : isCheckedExternalLinks
    };
        try {
            // Mandi la mappa al database con Axios
            await axiosClient.put('/api/user/profile_visibility', prefMap);
            alert("preferences updated!");
            } catch (error) {
                console.error("Errore nel salvataggio", error);
    }
  };


useEffect(() => { 

    retrievePreferences()
    retrieveProfileData()



},[])
//console.log(userData)

return (
    <div>
          <Navbar></Navbar>

        <div className="grid grid-cols-5">

        {/* PARTE DELLA MODIFICA DEL PROFILO */}
        <div className="flex flex-col rounded-2xl border-2 border-gray-500 col-span-3 mt-12 col-start-2"> 
            <div>
                <p className="text-2xl p-3 mr-2 font-bold">
                  Modify Your profile Data
                </p>
            </div>
             <div className="flex flex-row items-center justify-around mb-6">
                    <div className="w-62  ">
                <p className="text-gray-600 text-xl">
                    Here you can change the data of your profile
                </p>
                </div>
                
            <div className="flex-col flex min-w-62 gap-6">
                <div className="flex flex-col p-2 m-1">
                    <span>
                        Name
                    </span>
                    <input
                    maxLength = {50} minLength= {3}
                    type="text" name="name" id="name" value = {formCurrentValues.name} placeholder={userData?.name || "none" } onChange={handleInput}>
                    </input>
                </div>

                <div className="flex flex-col p-2 m-1 ">
                    <span>
                        Surname
                    </span>
                    <input
                    maxLength = {50} minLength= {3}
                    type="text" name="surname" id="surname" value = {formCurrentValues.surname} placeholder={userData?.surname || "none"} onChange={handleInput}>
                    </input>
                </div>


                

                     <div className="flex flex-col p-2 m-1 ">
                    <span>
                       Username
                    </span>
                    <input
                    maxLength = {50} minLength= {3}
                    type="text" name="display_name" id="display_name" value = {formCurrentValues.display_name} placeholder={userData?.diplay_name || "none"} onChange={handleInput}>
                    </input>
                </div> 

                <div className="pl-2 mt-4">
                            <button className=" cursor-pointer flex felx-row items-center justify-center w-20 h-8 p-3 m-1 bg-gray-300 hover:bg-gray-100 rounded-2xl border border-gray-800 hover:border-gray-400"
                                onClick={() => HandleProfileDataModification()}
                                
                                >
                                <p>Update </p>
                            </button>
                        </div>

                </div>
            </div>
                    
        </div>

        {/*PARTE DEI LINK ESTERNI */}
            <div className="flex flex-col rounded-2xl border-2 border-gray-500 col-span-3 mt-12 col-start-2"> 
            <div>
                <p className="text-2xl p-3 mr-2 font-bold">
                    External Links
                </p>
            </div>
             <div className="flex flex-row items-center justify-around mb-6">
                    <div className="w-62  ">
                <p className="text-gray-600 text-xl">
                    Here you can modify your external link, those will be really usefull for sharing and take the request from the other Users!
                </p>
                </div>
                
            <div className="flex-col flex min-w-62 gap-6">
                <div className="flex flex-col p-2 m-1">
                    <span>
                      Facebook
                    </span>
                    <input
                    maxLength = {50} minLength= {3}
                    onChange={handleLinksInput}
                    type="text" name="facebook" id="facebook" value = {formCurrentValues.external_links.facebook} placeholder={userData?.external_links.facebook || "none"}>
                    </input>
                </div>

                <div className="flex flex-col p-2 m-1 ">
                    <span>
                        Instagram
                    </span>
                    <input
                    maxLength = {50} minLength= {3}
                    onChange={handleLinksInput}
                    type="text" name="instagram" id="instagram" value = {formCurrentValues.external_links.instagram} placeholder={userData?.external_links.instagram || "none"}>
                    </input>
                </div>


                <div className="flex flex-col p-2 m-1 ">
                    <span>
                       Telegram
                    </span>
                    <input
                    maxLength = {50} minLength= {3}
                    onChange={handleLinksInput}
                    type="email" name="telegram" id="telegram" value = {formCurrentValues.external_links.telegram} placeholder={userData?.external_links.telegram || "none"}>
                    </input>
                </div>

                     <div className="flex flex-col p-2 m-1 ">
                    <span>
                      Whatsapp
                    </span>
                    <input
                    maxLength = {50} minLength= {3}
                    onChange={handleLinksInput}
                    type="text" name="whatsapp" id="whatsapp"  value = {formCurrentValues.external_links.whatsapp} placeholder={userData?.external_links.whatsapp || "none"}>
                    </input>
                </div> 

                    <div className="pl-2 mt-4">
                            <button className=" cursor-pointer flex felx-row items-center justify-center w-20 h-8 p-3 m-1 bg-gray-300 hover:bg-gray-100 rounded-2xl border border-gray-800 hover:border-gray-400"
                                 onClick = {() =>  HandleProfileDataModification()}>
                                <p>Update </p>
                            </button>
                        </div>

            

                </div>
            </div>
                    
        </div>



        
        {/* parte della  visibilità del profilo */}
        
        <div className=" flex flex-col rounded-2xl border-2 border-gray-500 col-span-3 mt-12 col-start-2">
            <div>
                <p className="text-2xl p-3 mr-2 font-bold">
                  Profile Settings
                </p>
            </div>


            <div className="flex flex-row items-center justify-around mb-6">
                    <div className="w-62  ">
                <p className="text-gray-600 text-xl">
                    Here you can change the visibility of the data on your profile
                </p>
                    </div>
                    <div className="flex-col flex min-w-62">
                        
                        <div className="flex-row flex items-center p-3 m-1">
                            <input
                                type="checkbox"
                                checked = {isCheckedLoans}
                                onChange={handleCheckboxChangeLoans}
                                className="w-5 h-5">

                            </input>
                                <span className="p-2">
                                    Allow loans statistics
                                </span>
                        </div>

                        <div className="flex-row flex items-center p-3 m-1">
                            <input
                                type="checkbox"
                                checked = {isCheckedBooks}
                                onChange={handleCheckboxChangeBooks}
                                className="w-5 h-5">

                            </input>
                                <span className="p-2">
                                    Allow books statistics
                                </span>
                        </div>

                        <div className="flex-row flex items-center p-3 m-1">
                            <input
                                type="checkbox"
                                checked = {isCheckedExternalLinks}
                                onChange={handleCheckboxChangeExternalLinks}
                                className="w-5 h-5">

                            </input>
                                <span className="p-2">
                                    Allow external links
                                </span>
                        </div>

                        <div className="pl-2 mt-4">
                            <button className=" cursor-pointer flex felx-row items-center justify-center w-20 h-8 p-3 m-1 bg-gray-300 hover:bg-gray-100 rounded-2xl border border-gray-800 hover:border-gray-400"
                                onClick= {HandleSavePreferences}>
                                <p>Update </p>
                            </button>
                        </div>


                    </div>

            

                </div>

            

            </div>

            {/* Parte della geolocalizzazione */}
            <div className=" overflow-hidden flex flex-col rounded-2xl border-2 border-gray-500 col-span-3 mt-12 col-start-2">
            <div>
                <p className="text-2xl p-3 mr-2 font-bold">
                 Geolocalization Settings
                </p>
            </div>


            <div className="flex flex-row items-center justify-around mb-6">
                    <div className="w-62  ">
                <p className="text-gray-600 text-xl">
                    Here you can decide when and if the app will retrieve your position
                </p>
                    </div>
                    
               <div className="flex-col flex min-w-62">
                        
                        <div className="flex-row flex items-center p-3 m-1">
                            <input
                                type="radio"
                                name = "geoRadio"
                                checked = {geoSetting === "auto"}
                                onChange={() => updateGeoSetting(true)}
                                className="w-5 h-5">

                            </input>
                                <span className="p-2">
                                   Automatically update
                                </span>
                        </div>
                    </div>


                       <div className="flex-col flex min-w-62">
                        
                        <div className="flex-row flex items-center p-3 m-1">
                            <input
                                
                                type="radio"
                                name = "geoRadio"
                                checked = {geoSetting === "manual"}
                                onChange={() => updateGeoSetting(false)}
                                className="w-5 h-5">

                            </input>
                                <span className="p-2">
                                    Update manually
                                </span>
                        </div>
                    </div>

                </div>

                    {(geoSetting ==="manual") && (
                    <>
                        <div className="h-64 w-full bg-amber-50 mb-1 ">
                            <MapContainer center={[manualCoords.lat, manualCoords.lng]} zoom={13} style={{ height: "100%", width: "100%" }}>
                                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        
                                    <LocationEventHandler onClickCoords={setManualCoords} />
                        
                                    {manualCoords && <Marker position={[manualCoords.lat, manualCoords.lng]} />}
                                </MapContainer>
                                                                
                        </div>
                        <div className="flex -flex-row justify-center items-center">
                            <button 
                            onClick = {handleSubmit}
                            className="bg-blue-700 border border-black rounded-xl hover:bg-blue-500 cursor-pointer text-white font-light p-1.5  m-2 max-w-24">
                            confirm
                            </button>
                        </div>
                    </>
                    )}

            </div>
        </div>
    </div>
) 



}


export default Settings