import { useState } from "react";
import axiosClient from "../api/axiosConfig";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/context";
import { Link } from "react-router-dom";
import { geoJSON } from "leaflet";
import {useEffect} from "react";
import { MapContainer } from "react-leaflet/MapContainer";
import { TileLayer } from "react-leaflet/TileLayer";
import { Marker } from "react-leaflet/Marker";
import { Popup } from "react-leaflet/Popup";
import { useMapEvents } from "react-leaflet/hooks";
import axios from "axios";

import "leaflet/dist/leaflet.css";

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



const Register = () => {

    const [geoChoice, setGeoChoice] = useState("browser") //scelta dell utente sul tipo di geolocalzzazione scelta
    const [searchQuery, setSearchQuery] = useState(""); //query per la ricerca dei comuni
    const [comuni,setComuni] = useState([])
    const [comuneSelected, setComuneSelected] = useState("")

    const [backError, setBackError] = useState("")

   const [manualCoords,setManualCoords] = useState({lat:41.89193,lng:12.51133})
    


    const { login } = useAuth();
    const navigate = useNavigate();
    //posizione
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");

    const handleName = (e) => {
        setName(e.target.value);
    }

    const handleEmail = (e) => {
        setEmail(e.target.value);
    }

    const handlePassword = (e) => {
        setPassword(e.target.value);
    }

    const retrievePosition = () => {
         //i need a promise there for stopping the code for getting executed before the data comes form the browser
        return new Promise((resolve, reject) => {
        
           
              
            //retrive geo from browser
        navigator.geolocation.getCurrentPosition(
          
        (position) => {
        const { latitude, longitude } = position.coords;
        return resolve ({latitude, longitude});
        
        },
        //the function navigator.geolocation.getCurrentPosition has two callbacks, one that return the positon (position) => and one for the errors (error)=>
         (error) => {   
            console.log("errore gestione coordinate")
            return resolve(({latitude:44.037,longitude:12.3355})) //per ora metto le coordinate di rimini, per prova in futuro devo gestire senza coordinate
        
         });
    })
    }
    
    const fetchComuni = async () => {
        try {
            const comResp = await axios.get("https://cudefacile.it/api/v1/comuni", {
            params: { q: searchQuery }
                });
            setComuni(comResp.data?.data ?? []);
    } catch (e) {
        setComuni([]);
        console.error(e.response?.data?.message || e.message);
    }



       
    }


    const handleSubmit = async (e) => {
        let lat = null;
        let long = null;

        e.preventDefault();

        try {
            if(geoChoice === "browser"){
            const GeoStatus = await retrievePosition();
           // console.log(GeoStatus.latitude + "and" + GeoStatus.longitude)
             lat = GeoStatus.latitude;
             long = GeoStatus.longitude;
            
            }
            else if (geoChoice === "manual"){
                console.log("manual coords",manualCoords )
                lat =manualCoords.lat;
                long = manualCoords.lng;


            } else if (geoChoice === "city"){

                if (comuni.length === 1) {
                    comuneCoords =  comuni[0];
                console.log("comune selezionato singolo:",comuneCoords)
                }
                else {
                console.log("comune selezionato:",comuneSelected)

                const comuneCoords = comuni.filter((comune) => comune.nome_comune === comuneSelected);
                console.log("filtro: ",comuneCoords[0].lat)
                lat = comuneCoords[0].lat;
                long = comuneCoords[0].lon;
                }
                
            }

            } catch (GeoE){
            console.log("no coordinates",GeoE)
        }

        try {
            //this is the call on the backend, it repsonds whit the _id and the token
            const regResp = await axiosClient.post('api/auth/register', { name, email, password, long, lat })
            console.log(regResp);
            //logghiamo il nuovo utente, registrandolo con il token
            login(regResp.data, regResp.data.token);
            navigate('/');

        } catch (error) {
            setBackError(error?.response.data.message)
            console.error(error?.response.data.message)
        }
    }

    useEffect(() => {

        if (geoChoice !== "city") return; //cosi evito di fare la chiamata al backend se non ho city
        fetchComuni();
    }, [searchQuery])

    return (
        <div className="min-h-screen bg-blue-950 flex items-center justify-center">
            <div className="container  max-w-md bg-gray-300 text-center rounded-lg p-4 mx-auto border border-black">
                <form onSubmit={handleSubmit}>
                    <div className="flex flex-col justify-evenly space-y-4">
                        <div>
                            <h1>REGISTER</h1>

                        </div>
                        <div>
                            <p>Name</p>
                            <input maxLength = {50} minLength= {3} value={name} onChange={handleName}  className="w-full border border-white rounded-lg p-3 focus:outline-none focus:border-blue-400" />
                        </div>
                        <div>
                            <p>Email</p>
                            <input maxLength = {50} minLength= {3} type ="email" value={email} onChange={handleEmail} className="w-full border border-white rounded-lg p-3 focus:outline-none focus:border-blue-400" />
                        </div>
                        <div>
                            <p>Password</p>
                            <input maxLength = {50} minLength= {3} value={password} onChange={handlePassword} type="password" className="w-full border border-white rounded-lg p-3 focus:outline-none focus:border-blue-400" />
                        </div>
                        {(backError) && (<div className="text-red-500">
                            {backError}
                        </div>
                        )
                        }
                        <div className ="flex flex-col gap-4">
                            <p>Geolocation option:</p>
                            <div className = "flex flex-row gap-4">
                            <input
                                id = "city"
                                type = "radio"
                                value ="city"
                                checked = {geoChoice === "city"}
                                onChange={(e) => setGeoChoice(e.target.value)}
                            >
                              
                            </input>
                            <label htmlFor="city">City</label>

                            <input
                                id = "browser"
                                type = "radio"
                                value ="browser"
                                checked = {geoChoice === "browser"}
                                onChange={(e) => setGeoChoice(e.target.value)}
                            >
                              
                            </input>
                            <label htmlFor="browser">Automatically detect</label>

                            <input
                                id = "manual"
                                type = "radio"
                                value ="manual"
                                checked = {geoChoice === "manual"}
                                onChange={(e) => setGeoChoice(e.target.value)}
                            >
                              
                            </input>
                            <label htmlFor="manual">Manual Entry</label>
                            </div>

                           

                        </div>
                         {(() => {
                                if  (geoChoice === "browser") {
                                    return (
                                        null
                                    )
                                }
                                else if (geoChoice ==="city") {
                                    return (
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <p>Input your city:</p>
                                            <input
                                                type = "text"
                                                value = {searchQuery}
                                                onChange = {(e) => setSearchQuery(e.target.value)}
                                            />
                                        </div>




                                        <select
                                            value={comuneSelected}
                                            onChange= {(e) => setComuneSelected(e.target.value)}>
                                                
                                               
                                        {comuni.map((comune) => (
                                            <option key ={comune.codice_istat} value= {comune.nome_comune}>
                                                {comune.nome_comune}
                                            </option>

                                        ))}
                                         </select>
                                    </div>)

                                }
                                else if (geoChoice ==="manual") {
                                    return(
                                    <div className="h-64 w-full bg-amber-50">
                                        <MapContainer center={[41.89193, 12.51133]} zoom={13} style={{ height: "100%", width: "100%" }}>
                                            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

                                            <LocationEventHandler onClickCoords={setManualCoords} />

                                            {manualCoords && <Marker position={[manualCoords.lat, manualCoords.lng]} />}
                                        </MapContainer>
                                    </div>
                                    )
                                }



                            })()}

                        <div>
                            <button type="submit" className='w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-900'>Register</button>
                        </div>
                        <div>
                            <Link to="/login" className='text-blue-500 hover:text-blue-800'>Instead Login</Link>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
    
}

export default Register