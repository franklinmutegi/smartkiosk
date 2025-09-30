import React, { useContext, useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  TextInput,
  Dimensions,
  ScrollView,
  Platform,
  View,
  Alert,
  Image,
  Text,
  ImageBackground,
  Button,
  TouchableOpacity,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import DateTimePickerModal from "react-native-modal-datetime-picker";

import { Table, Row, Rows } from "react-native-table-component";
import { useWindowDimensions } from "react-native";
import * as Print from "expo-print";
import { shareAsync } from "expo-sharing";

import FormButton from "../components/formButton.js";
import FormInput from "../components/formInput.js";
import Loading from "../components/loading.js";
import FormInputRef from "../components/formInputref.js";
import { AuthContext } from "../context/authProvider.js";
import { auth, app } from "../firebase/index.js";

import firebase from "firebase/compat/app";
import "firebase/compat/firestore";
import "firebase/compat/storage";

import keys from "../context/keys.js";

const image = require("../assets/background3.jpg");
const { width: screenWidth, height: screenHeight } = Dimensions.get("screen");

if (!firebase.apps.length) {
  firebase.initializeApp(keys.firebaseConfig);
}
const storage = firebase.storage();

const DailySalesReport = ({ route, navigation }) => {
  var day = new Date().getDate();
  var month = new Date().getMonth() + 1;
  var year = new Date().getFullYear();
  var hour = new Date().getHours();
  var min = new Date().getMinutes();
  var sec = new Date().getSeconds();
  var currentdate = year.toString() + "-" + month.toString() + "-" + day.toString();
  var currenttime = hour.toString() + ":" + min.toString() + ":" + sec.toString();
  var yearmonth = year.toString() + month.toString();
  var today = day.toString();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [dueDate, setDueDate] = useState("");

  const showDatePicker = () => {
    setDatePickerVisible(true);
  };

  const hideDatePicker = () => {
    setDatePickerVisible(false);
  };

  const handleConfirm = (date) => {
    setSelectedDate(date);
    setDueDate(date.toLocaleDateString());
    hideDatePicker();
  };

  const { width: widthh } = useWindowDimensions();

  const { companyname } = route.params;

  const [selectedPrinter, setSelectedPrinter] = React.useState();
  const [data1, setDataItems] = useState([]);
  const [data3, setDataItemst] = useState([]);
  const [companyName, setCompanyName] = useState(companyname);
  const [salesTotal, setSalesTotal] = useState(0);

  const data2 = data1.map((dataitem) => [
    dataitem.productid,
    dataitem.description,
    dataitem.sellingprice,
    dataitem.salesstock,
    dataitem.salessellprice,
  ]);

  var tableHead = ["Product No.", "Description", "Selling Price", "Stock Sold", "Daily Sales"];
  var totalHead = ["", "Sales Total", "", "", salesTotal];
  var widthArr = [100, 100, 60, 50, 60];

  // Build HTML rows string from data1
  function buildTableRows() {
    if (!data1 || data1.length === 0) return "";
    return data1
      .map((val) => {
        const pid = val.productid ?? "";
        const desc = val.description ?? "";
        const sell = val.sellingprice ?? "";
        const sold = val.salesstock ?? "";
        const sellprice = val.salessellprice ?? "";
        return `<tr>
          <td style="border:1px solid black; padding:4px;">${escapeHtml(pid)}</td>
          <td style="border:1px solid black; padding:4px;">${escapeHtml(desc)}</td>
          <td style="border:1px solid black; padding:4px; text-align:right;">${escapeHtml(sell)}</td>
          <td style="border:1px solid black; padding:4px; text-align:right;">${escapeHtml(sold)}</td>
          <td style="border:1px solid black; padding:4px; text-align:right;">${escapeHtml(sellprice)}</td>
        </tr>`;
      })
      .join("");
  }

  // simple html escaper
  function escapeHtml(text) {
    if (text === null || text === undefined) return "";
    return String(text)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  // Create the html object expected by expo-print
  function makeHtml() {
    const rows = buildTableRows();
    return {
      html: `
      <!doctype html>
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <style>
          body { font-family: Helvetica, Arial, sans-serif; text-align: center; color: #000; }
          table { margin:auto; border: 1px solid black; text-align: center; width: 100%; border-collapse: collapse; max-width: 760px;}
          th, td { border: 1px solid black; padding: 6px; }
          th { background: #f2f2f2; }
          .title { font-size: 20px; font-weight: 500; margin-bottom: 12px; }
        </style>
      </head>
      <body>
        <div class="title">${escapeHtml(dueDate)} Daily-Sales Report: ${escapeHtml(companyName)}</div>
        <table>
          <thead>
            <tr>
              <th>Product No.</th>
              <th>Description</th>
              <th>Selling Price</th>
              <th>Stock Sold</th>
              <th>Daily Sales</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
            <tr>
              <td></td>
              <td>Sales Total</td>
              <td></td>
              <td></td>
              <td>${escapeHtml(salesTotal)}</td>
            </tr>
          </tbody>
        </table>
        <p>Thank you!</p>
      </body>
      </html>
    `,
    };
  }

  useEffect(() => {
    yearmonth = selectedDate.getFullYear().toString() + (selectedDate.getMonth() + 1).toString();
    today = selectedDate.getDate().toString();

    let unsubscribe = () => {};

    async function getSalesList() {
      unsubscribe = firebase
        .firestore()
        .collection("systemsmartkiosk/" + companyName + "/dailysaleslist/" + yearmonth + "/" + today)
        .where("salesstock", "!=", 0)
        .onSnapshot((querySnapshot) => {
          const items = [];
          querySnapshot.forEach((documentSnapshot) => {
            items.push({
              ...documentSnapshot.data(),
              key: documentSnapshot.id,
            });
          });
          setDataItems(items);
        });
    }
    getSalesList();

    async function getTotalSale() {
      let doc2 = await firebase
        .firestore()
        .collection("systemsmartkiosk/" + companyName + "/dailysaleslist/" + yearmonth + "/" + today)
        .doc("salestotal")
        .get();

      if (!doc2.exists) {
        setSalesTotal(0);
      } else {
        let dataObj = doc2.data();
        setSalesTotal(dataObj.dailysalesselltotal ?? 0);
      }
    }
    getTotalSale();
    setDueDate(selectedDate.toLocaleDateString());

    return () => {
      // cleanup realtime listener
      try {
        unsubscribe();
      } catch (e) {}
    };
  }, [selectedDate]);

  const print = async () => {
    const htmlObj = makeHtml();
    await Print.printAsync(htmlObj);
  };

  const printToFile = async () => {
    const htmlObj = makeHtml();
    const { uri } = await Print.printToFileAsync(htmlObj);
    console.log("File has been saved to:", uri);
    await shareAsync(uri, { UTI: ".pdf", mimeType: "application/pdf" });
  };

  const selectPrinter = async () => {
    const printer = await Print.selectPrinterAsync(); // iOS only
    setSelectedPrinter(printer);
  };

  return (
    <View style={styles.root}>
      <View style={styles.container1}>
        <View style={styles.cardp}>
          <TouchableOpacity style={styles.button} onPress={print}>
            <MaterialCommunityIcons name="printer" color="white" size={16} />
            <Text style={styles.loginButtonLabel}>Print</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={printToFile}>
            <MaterialCommunityIcons name="share" color="white" size={16} />
            <Text style={styles.loginButtonLabel}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={showDatePicker} style={styles.button}>
            <Text style={{ fontSize: 12, color: "white", fontWeight: "400", margin: 5 }}>
              Select Date
            </Text>
            <MaterialCommunityIcons name="calendar-range-outline" marginBottom={5} color="white" size={15} />
            <DateTimePickerModal date={selectedDate} isVisible={datePickerVisible} mode="date" onConfirm={handleConfirm} onCancel={hideDatePicker} />
          </TouchableOpacity>
          {Platform.OS === "ios" && (
            <>
              <View style={styles.spacer} />
              <Button title="Select printer" onPress={selectPrinter} />
              <View style={styles.spacer} />
              {selectedPrinter ? <Text style={styles.printer}>{`Selected printer: ${selectedPrinter.name}`}</Text> : undefined}
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.name}> [{dueDate}] Daily-Sales Report: {companyName}</Text>
        </View>

        <View style={styles.card1}>
          <ScrollView horizontal={true}>
            <Table borderStyle={{ borderWidth: 1, borderColor: "skyblue" }}>
              <Row data={tableHead} widthArr={widthArr} style={styles.content} textStyle={styles.name} />
              <Rows data={data2} widthArr={widthArr} style={styles.content} textStyle={styles.time} />
              <Row data={totalHead} widthArr={widthArr} style={styles.content} textStyle={styles.name} />
            </Table>
          </ScrollView>
          <Text style={styles.name}> ThankYou </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(253, 0, 232, 0.34)",
  },
  image: {
    flex: 1,
    resizeMode: "cover",
  },
  container1: {
    backgroundColor: "rgba(253, 0, 232, 0.34)",
    alignItems: "center",
    flex: 1,
  },
  content: {
    backgroundColor: "rgba(253, 0, 232, 0.34)",
    fontSize: 18,
  },
  contentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  separator: {
    height: 2,
    backgroundColor: "#CCCCCC",
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 22,
    marginLeft: 20,
  },
  time: {
    fontSize: 14,
    fontWeight: "300",
    color: "white",
    justifyContent: "center",
    padding: 5,
  },
  name: {
    fontSize: 16,
    fontWeight: "500",
    color: "white",
    padding: 5,
  },
  card: {
    backgroundColor: "rgba(253, 0, 232, 0.34)",
    borderRadius: 2,
    shadowColor: "#3aa245",
    elevation: 0,
    padding: 10,
    marginTop: 2,
    width: "98%",
    alignItems: "center",
  },
  card1: {
    backgroundColor: "rgba(253, 0, 232, 0.16)",
    borderRadius: 2,
    shadowColor: "#3aa245",
    elevation: 0,
    padding: 10,
    paddingBottom: 30,
    marginTop: 2,
    width: "98%",
    alignItems: "center",
  },
  cardp: {
    backgroundColor: "transparent",
    borderRadius: 2,
    shadowColor: "#3aa245",
    elevation: 0,
    padding: 5,
    marginTop: 2,
    width: "98%",
    flexDirection: "row-reverse",
  },
  button: {
    backgroundColor: "rgba(253, 0, 232, 0.56)",
    borderRadius: 25,
    padding: 8,
    marginTop: 2,
    alignItems: "center",
    flexDirection: "row",
    marginLeft: 5,
  },
  loginButtonLabel: {
    fontSize: 12,
    color: "white",
  },
  spacer: {
    height: 8,
  },
  printer: {
    fontSize: 12,
    color: "white",
  },
});

export default DailySalesReport;
