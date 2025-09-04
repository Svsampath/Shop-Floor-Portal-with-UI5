sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/m/MessageToast",
	"sap/ui/model/json/JSONModel"
], function (Controller, Filter, FilterOperator, MessageToast, JSONModel) {
	"use strict";

	return Controller.extend("SHOP_FLOOR_PORTAL.controller.Production", {

		onInit: function () {
			this.oModel = this.getOwnerComponent().getModel();
			this.oAppStateModel = this.getOwnerComponent().getModel("appState");
			this.oAppStateModel.setProperty("/filteredProductionCount", 0);
			
			// Create local JSON model for table data
			this.oTableModel = new JSONModel();
			this.getView().setModel(this.oTableModel, "tableData");
			
			// Load data
			this._loadProductionData();
		},

		_loadProductionData: function () {
			var sPlantId = this.oAppStateModel.getProperty("/plantId") || "0001";
			
			console.log("Loading production data for plant:", sPlantId);
			
			// Read data from OData and put into JSON model
			this.oModel.read("/prodSet", {
				filters: [new Filter("Werks", FilterOperator.EQ, sPlantId)],
				success: function(oData) {
					console.log("Production OData Success - Total records:", oData.results.length);
					console.log("First 3 production records:", oData.results.slice(0, 3));
					
					// Set data to local JSON model
					this.oTableModel.setData({
						productionOrders: oData.results
					});
					
					// Update count
					this.oAppStateModel.setProperty("/filteredProductionCount", oData.results.length);
					
					// Bind table to JSON model
					this._bindTable();
					
				}.bind(this),
				error: function(oError) {
					console.error("Production OData Error:", oError);
					MessageToast.show("Failed to load production data");
				}
			});
		},

		_bindTable: function() {
			var oTable = this.byId("productionTable");
			
			// Bind to local JSON model
			oTable.bindItems({
				path: "tableData>/productionOrders",
				template: new sap.m.ColumnListItem({
					cells: [
						new sap.m.Text({ text: "{tableData>Aufnr}" }),
						new sap.m.Text({ text: "{tableData>Auart}" }),
						new sap.m.Text({ text: "{tableData>Ktext}" }),
						new sap.m.Text({ text: "{path: 'tableData>Gstrp', formatter: '.formatDate'}" }),
						new sap.m.Text({ text: "{path: 'tableData>Gltrp', formatter: '.formatDate'}" }),
						new sap.m.Text({ text: "{tableData>Gamng} {tableData>Meins}" }),
						new sap.m.Text({ text: "{tableData>Status}" }),
						new sap.m.Text({ text: "{tableData>Ernam}" }),
						new sap.m.Text({ text: "{tableData>OrderCount}" })
					]
				})
			});
		},

		formatDate: function(oDate) {
			if (!oDate) return "";
			try {
				return new Date(oDate).toLocaleDateString();
			} catch (e) {
				return oDate ? oDate.toString() : "";
			}
		},

		onApplyFilter: function () {
		var sMonth = this.byId("monthSelect").getSelectedKey();
		var sYear = this.byId("yearSelect").getSelectedKey();
		
		console.log("Applying production filter - Month:", sMonth, "Year:", sYear);
		
		// Get all production orders from the table model
		var aAllOrders = this.oTableModel.getProperty("/productionOrders") || [];
		console.log("Total production orders to filter:", aAllOrders.length);
		
		// Debug: Show first few dates to understand format
		if (aAllOrders.length > 0) {
		console.log("Sample Gstrp values:");
		 for (var i = 0; i < Math.min(5, aAllOrders.length); i++) {
		  console.log("Order", i, "Gstrp:", aAllOrders[i].Gstrp, "Type:", typeof aAllOrders[i].Gstrp);
		 }
		}
		
		var aFilteredOrders = aAllOrders.filter(function(oOrder) {
		var sGstrp = oOrder.Gstrp;
		 if (!sGstrp) {
		   console.log("No Gstrp for order:", oOrder.Aufnr);
		  return false;
		 }
		 
		 // Convert date to string if it's a Date object
		 var sDateStr = "";
		if (sGstrp instanceof Date) {
		  sDateStr = sGstrp.toISOString();
		 } else {
		  sDateStr = sGstrp.toString();
		  }
			
			console.log("Processing production order:", oOrder.Aufnr, "Date string:", sDateStr);
			
			// Check year filter
			if (sYear && sDateStr.indexOf(sYear) === -1) {
				console.log("Year filter failed for:", oOrder.Aufnr, "Expected:", sYear, "Found in:", sDateStr);
				return false;
			}
			
			// Check month filter
			if (sMonth) {
				var sMonthPadded = sMonth.padStart(2, '0');
				var sMonthPattern = "-" + sMonthPadded + "-";
				console.log("Looking for month pattern:", sMonthPattern, "in:", sDateStr);
				if (sDateStr.indexOf(sMonthPattern) === -1) {
					console.log("Month filter failed for:", oOrder.Aufnr, "Expected:", sMonthPattern, "Found in:", sDateStr);
					return false;
				}
			}
			
			console.log("Production order passed filters:", oOrder.Aufnr);
			return true;
		});
		
		console.log("Filtered production orders:", aFilteredOrders.length);
		console.log("Sample filtered production orders:", aFilteredOrders.slice(0, 3));
		
		// Update table with filtered data
		this.oTableModel.setData({
			productionOrders: aFilteredOrders
		});
		
		// Update count
		this.oAppStateModel.setProperty("/filteredProductionCount", aFilteredOrders.length);
		 
		MessageToast.show("Production filter applied - " + aFilteredOrders.length + " records found");
	},

		onClearFilter: function () {
		this.byId("monthSelect").setSelectedKey("");
		this.byId("yearSelect").setSelectedKey("");
		
		// Reload all data
		this._loadProductionData();
		
		MessageToast.show("Production filters cleared");
		},

		onRefreshData: function() {
		this._loadProductionData();
		MessageToast.show("Production data refreshed");
		},

		onNavBack: function () {
			this.getRouter().navTo("dashboard");
		},

		getRouter: function () {
			return this.getOwnerComponent().getRouter();
		}

	});
});
