sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/m/MessageToast"
], function (Controller, MessageToast) {
	"use strict";

	return Controller.extend("SHOP_FLOOR_PORTAL.controller.Login", {

		onInit: function () {
			this.oModel = this.getOwnerComponent().getModel();
			this.oAppStateModel = this.getOwnerComponent().getModel("appState");
			
			// Check if model is loaded
			if (!this.oModel) {
				console.error("OData model not found");
			} else {
				console.log("OData model loaded:", this.oModel.sServiceUrl);
			}
		},

		onLoginPress: function () {
			var sPlantId = this.byId("plantIdInput").getValue().trim();
			var sPassword = this.byId("passwordInput").getValue().trim();

			if (!sPlantId || !sPassword) {
				MessageToast.show("Please enter both Plant ID and Password");
				return;
			}

			MessageToast.show("Authenticating...");
			
			// Call LOGINSet OData service
			var sPath = "/LOGINSet(Plantid='" + sPlantId + "',Password='" + sPassword + "')";
			console.log("Login path: ", sPath);
			
			this.oModel.read(sPath, {
				success: function (oData) {
					console.log("Login response:", oData);
					if (oData && oData.Status === "SUCCESS") {
						MessageToast.show("Login successful!");
						// Store plant ID for filtering
						this.oAppStateModel.setProperty("/plantId", sPlantId);
						// Navigate to dashboard
						this.getRouter().navTo("dashboard");
					} else {
						MessageToast.show("Login failed: " + (oData.Status || "Invalid credentials"));
					}
				}.bind(this),
				error: function (oError) {
					console.error("Login error:", oError);
					var sErrorMsg = "Login failed. ";
					
					if (oError.statusCode === 404) {
						sErrorMsg += "Service not found. Check your connection.";
					} else if (oError.statusCode === 500) {
						sErrorMsg += "Server error. Please try again later.";
					} else if (oError.statusCode === 0) {
						sErrorMsg += "Network error. Check your internet connection.";
					} else {
						sErrorMsg += "Please check your credentials and try again.";
					}
					
					MessageToast.show(sErrorMsg);
				}.bind(this)
			});
		},

		getRouter: function () {
			return this.getOwnerComponent().getRouter();
		}

	});
});
