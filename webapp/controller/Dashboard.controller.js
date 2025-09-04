sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/m/MessageToast",
	"sap/m/MessageBox",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator"
], function (Controller, MessageToast, MessageBox, Filter, FilterOperator) {
	"use strict";

	return Controller.extend("SHOP_FLOOR_PORTAL.controller.Dashboard", {

		onInit: function () {
			this.oModel = this.getOwnerComponent().getModel();
			this.oAppStateModel = this.getOwnerComponent().getModel("appState");
			
			// Load dashboard data
			this._loadDashboardData();
		},

		_loadDashboardData: function () {
			var sPlantId = this.oAppStateModel.getProperty("/plantId") || "0001";
			
			// Set default counts first to ensure tiles show
			this.oAppStateModel.setProperty("/planningCount", 0);
			this.oAppStateModel.setProperty("/productionCount", 0);
			
			// Load planning data count
			this.oModel.read("/PLANSet", {
				filters: [new Filter("Werks", FilterOperator.EQ, sPlantId)],
				success: function (oData) {
					this.oAppStateModel.setProperty("/planningCount", oData.results.length);
				}.bind(this),
				error: function () {
					this.oAppStateModel.setProperty("/planningCount", "Error");
					MessageToast.show("Failed to load planning data");
				}.bind(this)
			});

			// Load production data count
			this.oModel.read("/prodSet", {
				filters: [new Filter("Werks", FilterOperator.EQ, sPlantId)],
				success: function (oData) {
					this.oAppStateModel.setProperty("/productionCount", oData.results.length);
				}.bind(this),
				error: function () {
					this.oAppStateModel.setProperty("/productionCount", "Error");
					MessageToast.show("Failed to load production data");
				}.bind(this)
			});
		},

		onPlanningTilePress: function () {
			this.getRouter().navTo("planning");
		},

		onProductionTilePress: function () {
			this.getRouter().navTo("production");
		},

		onLogoutPress: function () {
			MessageBox.confirm("Are you sure you want to logout?", {
				title: "Logout Confirmation",
				onClose: function (oAction) {
					if (oAction === MessageBox.Action.OK) {
						// Clear app state
						this.oAppStateModel.setData({
							plantId: "",
							planningCount: 0,
							productionCount: 0,
							filteredPlanningCount: 0
						});
						// Navigate to login
						this.getRouter().navTo("login");
						MessageToast.show("Logged out successfully");
					}
				}.bind(this)
			});
		},

		getRouter: function () {
			return this.getOwnerComponent().getRouter();
		}

	});
});
