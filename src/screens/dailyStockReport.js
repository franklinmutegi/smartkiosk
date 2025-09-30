import React, { useState, useEffect } from "react";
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
  Button,
  TouchableOpacity,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { Table, Row, Rows } from "react-native-table-component";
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

const { width, height } = Dimensions.get("screen");

const DailyStockReport = ({ route, navigation }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [dueDate, setDueDate] = useState("");
  const { companyname } = route.params;

  const [selectedPrinter, setSelectedPrinter] = useState();
  const [data1, setDataItems] = useState([]);
  const [companyName, setCompanyName] = useState(companyname);
  const [purchaseTotal, setPurchaseTotal] = useState(0);

  const tableHead = ["Product No.", "Description", "Todays Stock", "Buying Price", "Total"];
  const totalHead = ["", "Purchase Total", "", "", purchaseTotal];
  const colWidths = [100, 100, 50, 60, 60];

  // 🔹 Build table rows for HTML export
  const buildTableRows = (items) =>
    items
      .map(
        (val) => `
      <tr>
        <td style="border: 1px solid black;">${val.productid}</td>
        <td style="border: 1px solid black;">${val.description}</td>
        <td style="border: 1px solid black;">${val.dailystock}</td>
        <td style="border: 1px solid black;">${val.buyingprice}</td>
        <td style="border: 1px solid black;">${val.dailybuyprice}</td>
      </tr>`
      )
      .join("");

  const showDatePicker = () => setDatePickerVisible(true);
  const hideDatePicker = () => setDatePickerVisible(false);

  const handleConfirm = (date) => {
    setSelectedDate(date);
    setDueDate(date.toLocaleDateString());
    hideDatePicker();
  };

  useEffect(() => {
    const yearmonth =
      selectedDate.getFullYear().toString() + (selectedDate.getMonth() + 1).toString();
    const today = selectedDate.getDate().toString();

    async function getDailyStockList() {
      firebase
        .firestore()
        .collection(`systemsmartkiosk/${companyName}/dailystocklist/${yearmonth}/${today}`)
        .where("dailystock", "!=", 0)
        .onSnapshot((querySnapshot) => {
          const items = [];
          querySnapshot.forEach((doc) => {
            items.push({
              ...doc.data(),
              key: doc.id,
            });
          });
          setDataItems(items);
        });
    }

    async function getTotalDailyStock() {
      const docRef = firebase
        .firestore()
        .collection(`systemsmartkiosk/${companyName}/dailystocklist/${yearmonth}/${today}`)
        .doc("dailystocktotal");
      const docSnap = await docRef.get();

      if (!docSnap.exists) {
        setPurchaseTotal(0);
      } else {
        let dataObj = docSnap.data();
        setPurchaseTotal(dataObj.dailystockbuytotal);
      }
    }

    getDailyStockList();
    getTotalDailyStock();
    setDueDate(selectedDate.toLocaleDateString());
  }, [selectedDate]);

  const print = async () => {
    const tableRows = buildTableRows(data1);
    const html = {
      html: `
      <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body style="text-align: center;">
        <h2 style="font-size: 30px; font-family: Helvetica Neue; text-align: center;">
          ${dueDate} Daily Stock Report: ${companyName}
        </h2>
        <table style="margin:auto; border: 1px solid black; width: 400; border-collapse:collapse;">
          <thead>
            <tr style="border: 1px solid black;">
              <th style="border: 1px solid black;">Product No.</th>
              <th style="border: 1px solid black;">Description</th>
              <th style="border: 1px solid black;">Todays Stock</th>
              <th style="border: 1px solid black;">Buying Price</th>
              <th style="border: 1px solid black;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
            <tr>
              <td></td>
              <td>Purchase Total</td>
              <td></td>
              <td></td>
              <td>${purchaseTotal}</td>
            </tr>
          </tbody>
        </table>
        <p>Thank you!</p>
      </body>
      </html>`,
    };
    await Print.printAsync(html);
  };

  const printToFile = async () => {
    const tableRows = buildTableRows(data1);
    const html = {
      html: `
      <html>
      <body>
        <h2>${dueDate} Daily Stock Report: ${companyName}</h2>
        <table border="1" style="border-collapse:collapse; width:100%;">
          ${tableRows}
          <tr>
            <td></td><td>Purchase Total</td><td></td><td></td><td>${purchaseTotal}</td>
          </tr>
        </table>
      </body>
      </html>`,
    };
    const { uri } = await Print.printToFileAsync(html);
    await shareAsync(uri, { UTI: ".pdf", mimeType: "application/pdf" });
  };

  const selectPrinter = async () => {
    const printer = await Print.selectPrinterAsync(); // iOS only
    setSelectedPrinter(printer);
  };

  // Data for react-native-table-component
  const data2 = data1.map((item) => [
    item.productid,
    item.description,
    item.dailystock,
    item.buyingprice,
    item.dailybuyprice,
  ]);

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
            <MaterialCommunityIcons
              name="calendar-range-outline"
              marginBottom={5}
              color="white"
              size={15}
            />
            <DateTimePickerModal
              date={selectedDate}
              isVisible={datePickerVisible}
              mode="date"
              onConfirm={handleConfirm}
              onCancel={hideDatePicker}
            />
          </TouchableOpacity>
          {Platform.OS === "ios" && (
            <>
              <View style={styles.spacer} />
              <Button title="Select printer" onPress={selectPrinter} />
              <View style={styles.spacer} />
              {selectedPrinter ? (
                <Text style={styles.printer}>{`Selected printer: ${selectedPrinter.name}`}</Text>
              ) : undefined}
            </>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.name}>
            [{dueDate}] Daily Stock Report: {companyName}
          </Text>
        </View>

        <View style={styles.card1}>
          <ScrollView horizontal={true}>
            <Table borderStyle={{ borderWidth: 1, borderColor: "skyblue" }}>
              <Row data={tableHead} widthArr={colWidths} style={styles.content} textStyle={styles.name} />
              <Rows data={data2} widthArr={colWidths} style={styles.content} textStyle={styles.time} />
              <Row data={totalHead} widthArr={colWidths} style={styles.content} textStyle={styles.name} />
            </Table>
          </ScrollView>
          <Text style={styles.name}> Thank You </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0, 149, 248, 0.34)",
  },
  container1: {
    backgroundColor: "rgba(0, 149, 248, 0.34)",
    alignItems: "center",
    flex: 1,
  },
  content: {
    backgroundColor: "rgba(0, 149, 248, 0.34)",
    fontSize: 18,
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
    backgroundColor: "rgba(0, 149, 248, 0.34)",
    borderRadius: 2,
    padding: 5,
    marginTop: 2,
    width: "98%",
    alignItems: "center",
  },
  card1: {
    backgroundColor: "rgba(0, 149, 248, 0.18)",
    borderRadius: 2,
    padding: 5,
    paddingBottom: 30,
    marginTop: 2,
    width: "98%",
    alignItems: "center",
  },
  cardp: {
    backgroundColor: "transparent",
    borderRadius: 2,
    padding: 5,
    marginTop: 2,
    width: "98%",
    flexDirection: "row-reverse",
  },
  button: {
    backgroundColor: "rgba(0, 149, 248, 0.63)",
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
});

export default DailyStockReport;
