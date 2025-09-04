sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/m/MessageToast",
	"sap/ui/model/json/JSONModel"
], function (Controller, Filter, FilterOperator, MessageToast, JSONModel) {
	"use strict";

	return Controller.extend("SHOP_FLOOR_PORTAL.controller.Planning", {

		onInit: function () {
			this.oModel = this.getOwnerComponent().getModel();
			this.oAppStateModel = this.getOwnerComponent().getModel("appState");
			this.oAppStateModel.setProperty("/filteredPlanningCount", 0);
			
			// Create local JSON model for table data
			this.oTableModel = new JSONModel();
			this.getView().setModel(this.oTableModel, "tableData");
			
			// Load data
			this._loadPlanningData();
		},

		_loadPlanningData: function () {
			var sPlantId = this.oAppStateModel.getProperty("/plantId") || "0001";
			
			console.log("Loading planning data for plant:", sPlantId);
			
			// Read data from OData and put into JSON model
			this.oModel.read("/PLANSet", {
				filters: [new Filter("Werks", FilterOperator.EQ, sPlantId)],
				success: function(oData) {
					console.log("OData Success - Total records:", oData.results.length);
					console.log("First 3 records:", oData.results.slice(0, 3));
					
					// Set data to local JSON model
					this.oTableModel.setData({
						planningOrders: oData.results
					});
					
					// Update count
					this.oAppStateModel.setProperty("/filteredPlanningCount", oData.results.length);
					
					// Bind table to JSON model
					this._bindTable();
					
				}.bind(this),
				error: function(oError) {
					console.error("OData Error:", oError);
					MessageToast.show("Failed to load planning data");
				}
			});
		},

		_bindTable: function() {
			var oTable = this.byId("planningTable");
			
			// Bind to local JSON model
			oTable.bindItems({
				path: "tableData>/planningOrders",
				template: new sap.m.ColumnListItem({
					cells: [
						new sap.m.Text({ text: "{tableData>Plnum}" }),
						new sap.m.Text({ text: "{tableData>Matnr}" }),
						new sap.m.Text({ text: "{path: 'tableData>StDate', formatter: '.formatDate'}" }),
						new sap.m.Text({ text: "{path: 'tableData>EdDate', formatter: '.formatDate'}" }),
						new sap.m.Text({ text: "{tableData>Gsmng} {tableData>Meins}" }),
						new sap.m.Text({ text: "{tableData>Dispo}" }),
					//	new sap.m.Text({ text: "{tableData>Ernam}" }),
						new sap.m.Text({ text: "{tableData>PeriodType}" }),
						new sap.m.Text({ text: "{tableData>PeriodValue}" })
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
		
		console.log("Applying filter - Month:", sMonth, "Year:", sYear);
		
		// Get all planning orders from the table model
		var aAllOrders = this.oTableModel.getProperty("/planningOrders") || [];
		console.log("Total orders to filter:", aAllOrders.length);
		
		// Debug: Show first few dates to understand format
		if (aAllOrders.length > 0) {
		console.log("Sample StDate values:");
		for (var i = 0; i < Math.min(5, aAllOrders.length); i++) {
		 console.log("Order", i, "StDate:", aAllOrders[i].StDate, "Type:", typeof aAllOrders[i].StDate);
		 }
		}
		
		var aFilteredOrders = aAllOrders.filter(function(oOrder) {
		var sStDate = oOrder.StDate;
		if (!sStDate) {
		 console.log("No StDate for order:", oOrder.Plnum);
		 return false;
		 }
		
		 // Convert date to string if it's a Date object
		 var sDateStr = "";
		 if (sStDate instanceof Date) {
		  sDateStr = sStDate.toISOString();
		 } else {
		  sDateStr = sStDate.toString();
		 }
		 
		 console.log("Processing order:", oOrder.Plnum, "Date string:", sDateStr);
		 
		 // Check year filter
		 if (sYear && sDateStr.indexOf(sYear) === -1) {
		  console.log("Year filter failed for:", oOrder.Plnum, "Expected:", sYear, "Found in:", sDateStr);
		  return false;
		 }
		 
		// Check month filter
		 if (sMonth) {
			var sMonthPadded = sMonth.padStart(2, '0');
			var sMonthPattern = "-" + sMonthPadded + "-";
			console.log("Looking for month pattern:", sMonthPattern, "in:", sDateStr);
			if (sDateStr.indexOf(sMonthPattern) === -1) {
				console.log("Month filter failed for:", oOrder.Plnum, "Expected:", sMonthPattern, "Found in:", sDateStr);
				return false;
			}
		}
		
		console.log("Order passed filters:", oOrder.Plnum);
		return true;
	});
	
	console.log("Filtered orders:", aFilteredOrders.length);
	console.log("Sample filtered orders:", aFilteredOrders.slice(0, 3));
	
	// Update table with filtered data
	this.oTableModel.setData({
		planningOrders: aFilteredOrders
	});
	
	// Update count
	this.oAppStateModel.setProperty("/filteredPlanningCount", aFilteredOrders.length);
	 
	MessageToast.show("Filter applied - " + aFilteredOrders.length + " records found");
},

		onClearFilter: function () {
			this.byId("monthSelect").setSelectedKey("");
			this.byId("yearSelect").setSelectedKey("");
			
			// Reload all data
			this._loadPlanningData();
			
			MessageToast.show("Filters cleared");
		},

		onRefreshData: function() {
			this._loadPlanningData();
			MessageToast.show("Data refreshed");
		},

		onNavBack: function () {
			this.getRouter().navTo("dashboard");
		},

		getRouter: function () {
			return this.getOwnerComponent().getRouter();
		}

	});
});