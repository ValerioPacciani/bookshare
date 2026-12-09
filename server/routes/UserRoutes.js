const express = require("express");
const controller = require("../controller/UserController");
const protectionMiddleware = require("../middleware/AuthenticationMiddleware");
const imagesMiddleware = require("../middleware/ImagesUploaderMiddleware");

const userRouter = express.Router();

//for not the active user, but for the external ones
userRouter.get("/external/data/:id",protectionMiddleware,controller.getExternalUserData)

userRouter.get("/genres_images",protectionMiddleware,controller.getGenreImage)
userRouter.get("/retrieve_pref",protectionMiddleware,controller.RetrieveSettings)
userRouter.get("/externalbook/:id",protectionMiddleware,controller.getExternalUserBookStatistics)
userRouter.post("/genres_images/:genre",protectionMiddleware,imagesMiddleware.single("genre_image"),controller.updateGenresImages)
userRouter.put("/update",protectionMiddleware,imagesMiddleware.single("avatar_image"),controller.updateProfileData)
userRouter.put("/profile_visibility",protectionMiddleware, controller.updateProfileSettings)
userRouter.put("/update/trust_index",protectionMiddleware,controller.updateTrustiness) //it take the id of the current user that lounch the modification
userRouter.put("/update/geo_flag",protectionMiddleware,controller.updateGeoFlag)
userRouter.put("/update/user_location",protectionMiddleware,controller.updateUserLocation)
userRouter.get(
  "/userlocation",
  protectionMiddleware,
  controller.getUserLocation,
);
userRouter.get("/data", protectionMiddleware, controller.getUserData);

module.exports = userRouter;
